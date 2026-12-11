package com.matbkhdeja.app.util;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.res.Configuration;

import androidx.appcompat.app.AppCompatDelegate;

/** Daylight is the house default; the espresso storefront is one tap away. */
public final class ThemeManager {

    private static final String PREFS = "matbakh_deja_prefs";
    private static final String KEY_MODE = "theme_mode";
    private static final String KEY_REVEAL = "theme_reveal_pending";
    private static final String MODE_LIGHT = "light";
    private static final String MODE_DARK = "dark";

    private ThemeManager() {
    }

    public static void applySavedTheme(Context context) {
        AppCompatDelegate.setDefaultNightMode(isDarkSaved(context)
                ? AppCompatDelegate.MODE_NIGHT_YES
                : AppCompatDelegate.MODE_NIGHT_NO);
    }

    public static boolean isDark(Context context) {
        int mode = context.getResources().getConfiguration().uiMode
                & Configuration.UI_MODE_NIGHT_MASK;
        return mode == Configuration.UI_MODE_NIGHT_YES;
    }

    /**
     * The next activity asks for one circular reveal so the palette change
     * spreads out of the sun/moon button instead of snapping on.
     */
    public static void toggle(Context context) {
        prefs(context).edit()
                .putString(KEY_MODE, isDark(context) ? MODE_LIGHT : MODE_DARK)
                .putBoolean(KEY_REVEAL, true)
                .apply();
        applySavedTheme(context);
    }

    public static boolean consumeReveal(Context context) {
        SharedPreferences prefs = prefs(context);
        if (!prefs.getBoolean(KEY_REVEAL, false)) return false;
        prefs.edit().putBoolean(KEY_REVEAL, false).apply();
        return true;
    }

    private static boolean isDarkSaved(Context context) {
        return MODE_DARK.equals(prefs(context).getString(KEY_MODE, MODE_LIGHT));
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
