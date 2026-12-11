package com.matbkhdeja.app.util;

import android.content.Context;

import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.os.LocaleListCompat;

import com.matbkhdeja.app.R;

import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Date;
import java.util.Locale;

public final class Lang {

    private static final String[] MONTHS_AR = {
            "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
            "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
    };
    private static final String[] MONTHS_EN = {
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    };

    private Lang() {
    }

    public static String current(Context context) {
        LocaleListCompat locales = AppCompatDelegate.getApplicationLocales();
        if (!locales.isEmpty()) {
            Locale first = locales.get(0);
            if (first != null) return first.getLanguage();
        }
        return context.getResources().getConfiguration().getLocales().get(0).getLanguage();
    }

    public static boolean isArabic(Context context) {
        return "ar".equals(current(context));
    }

    public static String pick(Context context, String arabic, String english) {
        return isArabic(context) ? arabic : english;
    }

    public static String money(double value) {
        DecimalFormat format = new DecimalFormat("#,###", DecimalFormatSymbols.getInstance(Locale.US));
        return format.format(value);
    }

    public static String money(Context context, double value) {
        return money(value) + " " + context.getString(R.string.currency);
    }

    public static String isoDate(long millis) {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(millis));
    }

    public static String prettyDate(Context context, String iso) {
        if (iso == null || !iso.matches("\\d{4}-\\d{2}-\\d{2}")) return iso == null ? "" : iso;
        try {
            Date date = new SimpleDateFormat("yyyy-MM-dd", Locale.US).parse(iso);
            if (date == null) return iso;
            Calendar calendar = Calendar.getInstance();
            calendar.setTime(date);
            int day = calendar.get(Calendar.DAY_OF_MONTH);
            int month = calendar.get(Calendar.MONTH);
            String monthName = isArabic(context) ? MONTHS_AR[month] : MONTHS_EN[month];
            return day + " " + monthName + " " + calendar.get(Calendar.YEAR);
        } catch (Exception parseFailure) {
            return iso;
        }
    }

    public static String prettyDateTime(Context context, long millis) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(millis);
        String date = prettyDate(context, isoDate(millis));
        int hour = calendar.get(Calendar.HOUR_OF_DAY);
        int minute = calendar.get(Calendar.MINUTE);
        int displayHour = hour % 12 == 0 ? 12 : hour % 12;
        String suffix = hour < 12
                ? (isArabic(context) ? "ص" : "am")
                : (isArabic(context) ? "م" : "pm");
        return String.format(Locale.US, "%s · %d:%02d %s", date, displayHour, minute, suffix);
    }

    public static String shortDate(Context context, long millis) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(millis);
        int month = calendar.get(Calendar.MONTH);
        String monthName = isArabic(context) ? MONTHS_AR[month] : MONTHS_EN[month];
        return calendar.get(Calendar.DAY_OF_MONTH) + " " + monthName;
    }

    public static String time(Context context, long millis) {
        Calendar calendar = Calendar.getInstance();
        calendar.setTimeInMillis(millis);
        int hour = calendar.get(Calendar.HOUR_OF_DAY);
        int minute = calendar.get(Calendar.MINUTE);
        int displayHour = hour % 12 == 0 ? 12 : hour % 12;
        String suffix = hour < 12
                ? (isArabic(context) ? "ص" : "am")
                : (isArabic(context) ? "م" : "pm");
        return String.format(Locale.US, "%d:%02d %s", displayHour, minute, suffix);
    }

    public static String duration(Context context, long millis) {
        if (millis <= 0) return isArabic(context) ? "الآن" : "now";
        long totalMinutes = millis / 60000L;
        long days = totalMinutes / (24 * 60);
        long hours = (totalMinutes % (24 * 60)) / 60;
        long minutes = totalMinutes % 60;
        if (isArabic(context)) {
            if (days > 0) return days + " يوم و" + hours + " ساعة";
            if (hours > 0) return hours + " ساعة و" + minutes + " دقيقة";
            return Math.max(1, minutes) + " دقيقة";
        }
        if (days > 0) return days + "d " + hours + "h";
        if (hours > 0) return hours + "h " + minutes + "m";
        return Math.max(1, minutes) + " min";
    }
}
