package com.matbkhdeja.app.util;

import android.content.Context;
import android.content.SharedPreferences;

import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.os.LocaleListCompat;

public final class LangManager {

    private static final String PREFS = "matbakh_deja_prefs";
    private static final String KEY_SEEDED = "locale_seeded";
    private static final String KEY_LANGUAGE = "language";
    private static final String KEY_TRANSITION = "locale_transition_pending";

    private LangManager() {
    }

    /** Arabic is the house language; seed it once, then respect the user's toggle. */
    public static void ensureArabicDefault(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (prefs.getBoolean(KEY_SEEDED, false)) return;
        prefs.edit()
                .putBoolean(KEY_SEEDED, true)
                .putString(KEY_LANGUAGE, "ar")
                .apply();
        AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags("ar"));
    }

    public static void toggle(Context context) {
        boolean arabic = Lang.isArabic(context);
        String next = arabic ? "en" : "ar";
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_LANGUAGE, next)
                .putBoolean(KEY_TRANSITION, true)
                .apply();
        AppCompatDelegate.setApplicationLocales(LocaleListCompat.forLanguageTags(next));
    }

    /** True once after a language switch, so the rebuilt screen can fade in. */
    public static boolean consumeTransition(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (!prefs.getBoolean(KEY_TRANSITION, false)) return false;
        prefs.edit().putBoolean(KEY_TRANSITION, false).apply();
        return true;
    }

    public static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
