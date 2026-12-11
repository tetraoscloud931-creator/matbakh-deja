package com.matbkhdeja.app.ui.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.OrderEntity;
import com.matbkhdeja.app.data.model.PrepStage;
import com.matbkhdeja.app.databinding.ItemPrepBinding;
import com.matbkhdeja.app.databinding.ItemPrepStageBinding;
import com.matbkhdeja.app.util.Booking;
import com.matbkhdeja.app.util.Lang;
import com.matbkhdeja.app.util.PrepPlanner;

import java.util.Collections;
import java.util.List;

public class OrderAdapter extends RecyclerView.Adapter<OrderAdapter.OrderViewHolder> {

    public interface Listener {
        void onShare(OrderEntity order);

        void onAdvance(OrderEntity order);

        void onDelete(OrderEntity order);
    }

    private List<OrderEntity> orders = Collections.emptyList();
    private long now = System.currentTimeMillis();
    private final Listener listener;

    public OrderAdapter(Listener listener) {
        this.listener = listener;
    }

    public void submit(List<OrderEntity> next) {
        orders = next == null ? Collections.emptyList() : next;
        notifyDataSetChanged();
    }

    public void setNow(long millis) {
        now = millis;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public OrderViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemPrepBinding binding = ItemPrepBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new OrderViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull OrderViewHolder holder, int position) {
        OrderEntity entity = orders.get(position);
        ItemPrepBinding row = holder.binding;
        boolean arabic = Lang.isArabic(row.getRoot().getContext());

        long pickup = Booking.pickupAtMillis(entity.pickupDate, entity.pickupTime);
        long prepStart = PrepPlanner.prepStart(pickup);
        List<PrepStage> stages = PrepPlanner.plan(pickup);

        row.prepOrderId.setText(row.getRoot().getContext().getString(R.string.prep_order_id, entity.id));
        row.prepCustomer.setText(entity.customerName);
        row.prepMeta.setText(row.getRoot().getContext().getString(
                R.string.prep_order_meta,
                entity.itemCount,
                Lang.money(row.getRoot().getContext(), entity.total)
        ));
        row.prepPickup.setText(row.getRoot().getContext().getString(
                R.string.prep_pickup_at,
                Lang.prettyDateTime(row.getRoot().getContext(), pickup)
        ));

        String status = entity.status == null ? SeedData.STATUS_NEW : entity.status;
        if (SeedData.STATUS_DONE.equals(status)) {
            row.prepStatus.setText(R.string.prep_status_done);
            row.prepStatus.setTextColor(row.getRoot().getContext().getColor(R.color.on_surface_muted));
            row.prepStatus.setBackgroundResource(R.drawable.bg_card_soft);
        } else if (SeedData.STATUS_PREP.equals(status)) {
            row.prepStatus.setText(R.string.prep_status_prep);
            row.prepStatus.setTextColor(row.getRoot().getContext().getColor(R.color.on_surface));
            row.prepStatus.setBackgroundResource(R.drawable.bg_pill_green);
        } else {
            row.prepStatus.setText(R.string.prep_status_new);
            row.prepStatus.setTextColor(row.getRoot().getContext().getColor(R.color.gold_accent));
            row.prepStatus.setBackgroundResource(R.drawable.bg_pill_gold_soft);
        }

        if (now < prepStart) {
            row.prepCountdown.setText(row.getRoot().getContext().getString(
                    R.string.prep_start_in,
                    Lang.duration(row.getRoot().getContext(), prepStart - now)
            ));
        } else if (now < pickup) {
            row.prepCountdown.setText(row.getRoot().getContext().getString(
                    R.string.prep_countdown,
                    Lang.duration(row.getRoot().getContext(), pickup - now)
            ));
        } else {
            row.prepCountdown.setText(R.string.prep_ready);
        }
        row.prepProgress.setProgressCompat(PrepPlanner.progressPercent(now, pickup), true);

        row.prepStages.removeAllViews();
        for (PrepStage stage : stages) {
            ItemPrepStageBinding stageRow = ItemPrepStageBinding.inflate(
                    LayoutInflater.from(row.getRoot().getContext()), row.prepStages, false);
            String label = row.getRoot().getContext().getString(PrepPlanner.labelRes(stage.kind));
            stageRow.stageName.setText(label);
            stageRow.stageTime.setText(row.getRoot().getContext().getString(
                    R.string.line_join,
                    Lang.shortDate(row.getRoot().getContext(), stage.startMillis),
                    Lang.time(row.getRoot().getContext(), stage.startMillis)));

            if (stage.isFinished(now)) {
                stageRow.stageDot.setBackgroundResource(R.drawable.bg_dot_green);
                stageRow.stageName.setTextColor(row.getRoot().getContext().getColor(R.color.success));
                stageRow.stageTime.setTextColor(row.getRoot().getContext().getColor(R.color.on_surface_muted));
            } else if (stage.contains(now)) {
                stageRow.stageDot.setBackgroundResource(R.drawable.bg_dot_gold);
                stageRow.stageName.setTextColor(row.getRoot().getContext().getColor(R.color.gold_accent));
                stageRow.stageName.setText(row.getRoot().getContext().getString(
                        R.string.prep_stage_now_label, label));
                stageRow.stageTime.setTextColor(row.getRoot().getContext().getColor(R.color.gold_accent));
            } else {
                stageRow.stageDot.setBackgroundResource(R.drawable.bg_dot_dim);
                stageRow.stageName.setTextColor(row.getRoot().getContext().getColor(R.color.on_surface_muted));
                stageRow.stageTime.setTextColor(row.getRoot().getContext().getColor(R.color.on_surface_muted));
            }
            row.prepStages.addView(stageRow.getRoot());
        }

        if (SeedData.STATUS_NEW.equals(status)) {
            row.prepAction.setVisibility(View.VISIBLE);
            row.prepAction.setText(R.string.prep_mark_prep);
            row.prepAction.setEnabled(true);
        } else if (SeedData.STATUS_PREP.equals(status)) {
            row.prepAction.setVisibility(View.VISIBLE);
            row.prepAction.setText(R.string.prep_mark_done);
            row.prepAction.setEnabled(true);
        } else {
            row.prepAction.setVisibility(View.GONE);
        }

        row.prepAction.setOnClickListener(v -> listener.onAdvance(entity));
        row.prepShare.setOnClickListener(v -> listener.onShare(entity));
        row.prepDelete.setOnClickListener(v -> listener.onDelete(entity));
        row.prepDelete.setContentDescription(row.getRoot().getContext()
                .getString(R.string.cd_delete) + " " + entity.id);
    }

    @Override
    public int getItemCount() {
        return orders.size();
    }

    static class OrderViewHolder extends RecyclerView.ViewHolder {
        final ItemPrepBinding binding;

        OrderViewHolder(ItemPrepBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
