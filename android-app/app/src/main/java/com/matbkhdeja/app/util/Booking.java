package com.matbkhdeja.app.util;

import android.content.Context;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.model.TimeSlot;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public final class Booking {

    private Booking() {
    }

    public static long minPickupMillis(long now) {
        return now + SeedData.BOOKING_WINDOW_HOURS * 60L * 60L * 1000L;
    }

    public static String minPickupIso(long now) {
        return Lang.isoDate(minPickupMillis(now));
    }

    public static boolean isPickupDateValid(String isoDate, long now) {
        return isoDate != null
                && isoDate.matches("\\d{4}-\\d{2}-\\d{2}")
                && isoDate.compareTo(minPickupIso(now)) >= 0;
    }

    public static long pickupAtMillis(String isoDate, String slotId) {
        Calendar calendar = Calendar.getInstance();
        String safeDate = isoDate == null || isoDate.isEmpty() ? minPickupIso(System.currentTimeMillis()) : isoDate;
        try {
            Date parsed = new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(safeDate);
            if (parsed != null) calendar.setTime(parsed);
        } catch (Exception ignored) {
            // Fall through with today's date; the UI validation still blocks bad bookings.
        }
        TimeSlot slot = SeedData.slot(slotId);
        calendar.set(Calendar.HOUR_OF_DAY, slot.startHour);
        calendar.set(Calendar.MINUTE, 0);
        calendar.set(Calendar.SECOND, 0);
        calendar.set(Calendar.MILLISECOND, 0);
        return calendar.getTimeInMillis();
    }

    public static String dateHint(Context context) {
        return context.getString(R.string.date_min_hint, Lang.prettyDate(context, minPickupIso(System.currentTimeMillis())));
    }
}
