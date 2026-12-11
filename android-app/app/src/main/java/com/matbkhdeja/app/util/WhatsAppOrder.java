package com.matbkhdeja.app.util;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.model.CustomerDetails;
import com.matbkhdeja.app.data.model.OrderLine;
import com.matbkhdeja.app.data.model.TimeSlot;

import java.util.ArrayList;
import java.util.List;

public final class WhatsAppOrder {

    private WhatsAppOrder() {
    }

    public static String buildMessage(Context context, List<OrderLine> lines, CustomerDetails details,
                                      double total, String template) {
        boolean arabic = Lang.isArabic(context);
        String itemsText;
        if (lines == null || lines.isEmpty()) {
            itemsText = arabic ? "• طلب خاص / استفسار من المنيو" : "• Custom request / menu question";
        } else {
            List<String> rows = new ArrayList<>();
            for (OrderLine line : lines) {
                String extras = line.nuts ? (arabic ? " (+ زبيب ومكسرات)" : " (+ raisins & nuts)") : "";
                String price = line.priceOnWa
                        ? context.getString(R.string.price_on_wa)
                        : Lang.money(context, line.lineTotal);
                rows.add("• " + line.qty + " × " + line.name + extras + " — (" + price + ")");
            }
            itemsText = String.join("\n", rows);
        }

        String message = template
                .replace("{name}", details.name.trim().isEmpty()
                        ? (arabic ? "عميل مطبخ ديجا" : "Matbkh Deja customer")
                        : details.name.trim())
                .replace("{total}", Lang.money(total))
                .replace("{date}", details.date.trim().isEmpty()
                        ? (arabic ? "يُحدد على واتساب" : "Confirmed on WhatsApp")
                        : Lang.prettyDate(context, details.date))
                .replace("{items}", itemsText);

        List<String> extras = new ArrayList<>();
        if (!details.area.trim().isEmpty()) {
            extras.add(context.getString(R.string.area_label).replace("*", "").trim() + ": " + details.area.trim());
        }
        TimeSlot slot = SeedData.slot(details.time);
        if (details.time != null && !details.time.isEmpty()) {
            String slotName = arabic ? slot.ar + " (" + slot.rangeAr + ")" : slot.en + " (" + slot.rangeEn + ")";
            extras.add(context.getString(R.string.time_label) + ": " + slotName);
        }
        if (!details.phone.trim().isEmpty()) {
            extras.add(context.getString(R.string.phone_label) + ": " + details.phone.trim());
        }
        if (!details.notes.trim().isEmpty()) {
            extras.add(context.getString(R.string.notes_label) + ": " + details.notes.trim());
        }
        extras.add(arabic ? "(حجز مسبق قبل الموعد بـ 48 ساعة)" : "(48h advance booking)");

        return message + "\n\n" + String.join("\n", extras);
    }

    public static boolean openWhatsApp(Context context, String message) {
        try {
            String url = "https://wa.me/" + SeedData.WHATSAPP_NUMBER
                    + "?text=" + Uri.encode(message);
            Intent intent = new Intent(Intent.ACTION_VIEW, Uri.parse(url));
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            if (intent.resolveActivity(context.getPackageManager()) == null) return false;
            context.startActivity(intent);
            return true;
        } catch (Exception failure) {
            return false;
        }
    }

    public static void share(Context context, String title, String message) {
        Intent intent = new Intent(Intent.ACTION_SEND);
        intent.setType("text/plain");
        intent.putExtra(Intent.EXTRA_TEXT, message);
        context.startActivity(Intent.createChooser(intent, title));
    }

    public static String shareLink(String message) {
        return "https://wa.me/" + SeedData.WHATSAPP_NUMBER + "?text=" + Uri.encode(message);
    }
}
