package com.matbkhdeja.app;

import android.app.Application;

import com.matbkhdeja.app.data.MatbakhRepository;
import com.matbkhdeja.app.util.LangManager;
import com.matbkhdeja.app.util.ThemeManager;

public class MatbakhApplication extends Application {

    @Override
    public void onCreate() {
        super.onCreate();
        ThemeManager.applySavedTheme(this);
        LangManager.ensureArabicDefault(this);
        MatbakhRepository.get(this).seedMenuIfEmpty();
    }
}
