package com.matbkhdeja.app.util;

import android.app.Activity;
import android.content.Context;
import android.content.ContextWrapper;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.core.content.ContextCompat;

import com.matbkhdeja.app.R;

import java.util.Map;
import java.util.WeakHashMap;

/**
 * A house-styled notice that slides above the navigation instead of the
 * system toast, so messages keep their typography and colour in both themes.
 */
public final class InAppMessage {

    public enum Kind { INFO, SUCCESS, ERROR }

    private static final long VISIBLE_MILLIS = 2400L;
    private static final Handler HANDLER = new Handler(Looper.getMainLooper());
    private static final Map<ViewGroup, Runnable> PENDING = new WeakHashMap<>();

    private InAppMessage() {
    }

    public static void info(View anchor, CharSequence message) {
        show(anchor, message, Kind.INFO);
    }

    public static void success(View anchor, CharSequence message) {
        show(anchor, message, Kind.SUCCESS);
    }

    public static void error(View anchor, CharSequence message) {
        show(anchor, message, Kind.ERROR);
    }

    public static void show(View anchor, CharSequence message, Kind kind) {
        if (anchor == null || message == null) return;
        Activity activity = activityOf(anchor.getContext());
        if (activity == null) return;

        ViewGroup host = activity.findViewById(R.id.toast_host);
        if (host == null) return;

        Runnable previous = PENDING.remove(host);
        if (previous != null) HANDLER.removeCallbacks(previous);
        host.removeAllViews();

        View bubble = LayoutInflater.from(activity)
                .inflate(R.layout.view_inapp_message, host, false);
        TextView text = bubble.findViewById(R.id.toast_message);
        ImageView icon = bubble.findViewById(R.id.toast_icon);

        text.setText(message);

        int iconRes;
        int tintRes;
        if (kind == Kind.SUCCESS) {
            iconRes = R.drawable.ic_check;
            tintRes = R.color.success;
        } else if (kind == Kind.ERROR) {
            iconRes = R.drawable.ic_close;
            tintRes = R.color.danger;
        } else {
            iconRes = R.drawable.ic_info;
            tintRes = R.color.gold;
        }
        icon.setImageResource(iconRes);
        icon.setColorFilter(ContextCompat.getColor(activity, tintRes));

        host.addView(bubble);

        float offset = 18f * activity.getResources().getDisplayMetrics().density;
        bubble.setAlpha(0f);
        bubble.setTranslationY(offset);
        bubble.setScaleX(0.96f);
        bubble.setScaleY(0.96f);
        bubble.animate()
                .alpha(1f)
                .translationY(0f)
                .scaleX(1f)
                .scaleY(1f)
                .setDuration(240L)
                .start();

        Runnable dismiss = () -> dismiss(host, bubble);
        PENDING.put(host, dismiss);
        HANDLER.postDelayed(dismiss, VISIBLE_MILLIS);

        bubble.setOnClickListener(view -> {
            HANDLER.removeCallbacks(dismiss);
            dismiss(host, bubble);
        });
    }

    private static void dismiss(ViewGroup host, View bubble) {
        if (bubble.getParent() != host) return;
        PENDING.remove(host);

        float offset = 14f * host.getResources().getDisplayMetrics().density;
        bubble.animate()
                .alpha(0f)
                .translationY(offset)
                .setDuration(180L)
                .withEndAction(() -> {
                    if (bubble.getParent() == host) host.removeView(bubble);
                })
                .start();
    }

    private static Activity activityOf(Context context) {
        Context current = context;
        while (current instanceof ContextWrapper) {
            if (current instanceof Activity) return (Activity) current;
            current = ((ContextWrapper) current).getBaseContext();
        }
        return null;
    }
}
