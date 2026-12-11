package com.matbkhdeja.app.util;

import android.content.Context;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.model.Order;
import com.matbkhdeja.app.data.model.OrderLine;
import com.matbkhdeja.app.data.model.PrepStage;

import java.util.ArrayList;
import java.util.List;

/**
 * The signature feature: plan the kitchen backwards from pickup.
 * Prep begins 18 hours before the pickup slot, always inside the 48-hour promise,
 * and every stage hands over to the next without gaps.
 */
public final class PrepPlanner {

    public static final long HOUR = 60L * 60L * 1000L;
    public static final long PREP_LEAD = 18L * HOUR;

    private PrepPlanner() {
    }

    public static List<PrepStage> plan(long pickupMillis) {
        List<PrepStage> stages = new ArrayList<>();
        stages.add(new PrepStage(PrepStage.Kind.SHOP, pickupMillis - 18L * HOUR, pickupMillis - 16L * HOUR));
        stages.add(new PrepStage(PrepStage.Kind.MARINATE, pickupMillis - 16L * HOUR, pickupMillis - 12L * HOUR));
        stages.add(new PrepStage(PrepStage.Kind.COOK, pickupMillis - 12L * HOUR, pickupMillis - 3L * HOUR));
        stages.add(new PrepStage(PrepStage.Kind.PACK, pickupMillis - 3L * HOUR, pickupMillis));
        stages.add(new PrepStage(PrepStage.Kind.PICKUP, pickupMillis, pickupMillis + HOUR));
        return stages;
    }

    public static long prepStart(long pickupMillis) {
        return pickupMillis - PREP_LEAD;
    }

    public static PrepStage activeStage(List<PrepStage> stages, long now) {
        for (PrepStage stage : stages) {
            if (stage.contains(now)) return stage;
        }
        return null;
    }

    public static PrepStage nextStage(List<PrepStage> stages, long now) {
        for (PrepStage stage : stages) {
            if (stage.startMillis > now) return stage;
        }
        return null;
    }

    public static int progressPercent(long now, long pickupMillis) {
        long start = prepStart(pickupMillis);
        if (now <= start) return 0;
        if (now >= pickupMillis) return 100;
        return (int) Math.round(((now - start) * 100.0) / (pickupMillis - start));
    }

    public static int labelRes(PrepStage.Kind kind) {
        switch (kind) {
            case SHOP:
                return R.string.prep_stage_shop;
            case MARINATE:
                return R.string.prep_stage_marinate;
            case COOK:
                return R.string.prep_stage_cook;
            case PACK:
                return R.string.prep_stage_pack;
            case PICKUP:
            default:
                return R.string.prep_stage_pickup;
        }
    }

    public static String headline(Context context, Order order, long pickupMillis, long now) {
        if (order.status.equals("done")) {
            return context.getString(R.string.prep_status_done);
        }
        if (now >= pickupMillis) {
            return context.getString(R.string.prep_ready);
        }
        PrepStage active = activeStage(plan(pickupMillis), now);
        if (active != null) {
            return context.getString(R.string.prep_active_stage, context.getString(labelRes(active.kind)));
        }
        return context.getString(R.string.prep_start_in, Lang.duration(context, prepStart(pickupMillis) - now));
    }

    public static String planMessage(Context context, Order order, long pickupMillis) {
        boolean arabic = Lang.isArabic(context);
        StringBuilder message = new StringBuilder();
        message.append(context.getString(R.string.prep_plan_header))
                .append(" — ")
                .append(order.id)
                .append('\n');
        message.append(arabic ? "الاستلام: " : "Pickup: ")
                .append(Lang.prettyDateTime(context, pickupMillis))
                .append("\n\n");

        List<PrepStage> stages = plan(pickupMillis);
        for (PrepStage stage : stages) {
            message.append("• ")
                    .append(context.getString(labelRes(stage.kind)))
                    .append(" — ")
                    .append(Lang.prettyDateTime(context, stage.startMillis))
                    .append('\n');
        }

        message.append('\n');
        if (order.items != null && !order.items.isEmpty()) {
            for (OrderLine line : order.items) {
                message.append("• ").append(line.qty).append(" × ").append(line.name);
                if (line.nuts) message.append(arabic ? " (+ زبيب ومكسرات)" : " (+ raisins & nuts)");
                message.append('\n');
            }
        }
        if (order.notes != null && !order.notes.trim().isEmpty()) {
            message.append(arabic ? "ملاحظات: " : "Notes: ").append(order.notes.trim()).append('\n');
        }
        message.append('\n').append(context.getString(R.string.prep_plan_footer));
        return message.toString();
    }
}
