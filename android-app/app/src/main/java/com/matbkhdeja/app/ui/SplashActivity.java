package com.matbkhdeja.app.ui;

import android.animation.AnimatorSet;
import android.animation.ObjectAnimator;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.view.View;
import android.view.animation.DecelerateInterpolator;
import android.view.animation.OvershootInterpolator;
import android.widget.FrameLayout;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.databinding.ActivitySplashBinding;

/** Brand opener, mirroring the website's intro: rings, sparks, and the pot mark. */
public class SplashActivity extends AppCompatActivity {

    private static final long HOLD_MILLIS = 2800L;
    private static final int PARTICLE_COUNT = 20;

    private ActivitySplashBinding binding;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable leave = this::openMenu;
    private boolean leaving;

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivitySplashBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        binding.splashSkip.setOnClickListener(view -> openMenu());

        animateRings();
        animateParticles();
        animateContent();

        handler.postDelayed(leave, HOLD_MILLIS);
    }

    private void animateRings() {
        animateRing(binding.splashRingOne, 0L, 2200L);
        animateRing(binding.splashRingTwo, 260L, 2400L);
        animateRing(binding.splashRingThree, 520L, 2600L);
    }

    private void animateRing(View ring, long delay, long duration) {
        ObjectAnimator scaleX = ObjectAnimator.ofFloat(ring, View.SCALE_X, 0.72f, 1.65f);
        ObjectAnimator scaleY = ObjectAnimator.ofFloat(ring, View.SCALE_Y, 0.72f, 1.65f);
        ObjectAnimator alpha = ObjectAnimator.ofFloat(ring, View.ALPHA, 0.85f, 0f);
        AnimatorSet set = new AnimatorSet();
        set.playTogether(scaleX, scaleY, alpha);
        set.setDuration(duration);
        set.setStartDelay(delay);
        set.setInterpolator(new DecelerateInterpolator());
        set.start();
    }

    private void animateParticles() {
        float density = getResources().getDisplayMetrics().density;
        int[] tones = {R.drawable.bg_dot_gold, R.drawable.bg_dot_cream, R.drawable.bg_dot_emerald};

        for (int index = 0; index < PARTICLE_COUNT; index++) {
            View spark = new View(this);
            spark.setBackgroundResource(tones[index % tones.length]);

            int size = Math.round((3 + (index * 13) % 6) * density);
            FrameLayout.LayoutParams params = new FrameLayout.LayoutParams(size, size);
            params.gravity = Gravity.CENTER;
            binding.splashParticles.addView(spark, params);

            double angle = Math.toRadians((index / (double) PARTICLE_COUNT) * 360d);
            float distance = (70f + (index * 37) % 140f) * density;

            ObjectAnimator driftX = ObjectAnimator.ofFloat(spark, View.TRANSLATION_X,
                    0f, (float) Math.cos(angle) * distance);
            ObjectAnimator driftY = ObjectAnimator.ofFloat(spark, View.TRANSLATION_Y,
                    0f, (float) Math.sin(angle) * distance);
            ObjectAnimator fade = ObjectAnimator.ofFloat(spark, View.ALPHA, 0f, 0.9f, 0f);

            AnimatorSet set = new AnimatorSet();
            set.playTogether(driftX, driftY, fade);
            set.setDuration(1450L);
            set.setStartDelay(120L + (index * 7) % 420L);
            set.setInterpolator(new DecelerateInterpolator());
            set.start();
        }
    }

    private void animateContent() {
        float lift = 16f * getResources().getDisplayMetrics().density;
        reveal(binding.splashLogo, 80L, lift, true);
        reveal(binding.splashOverline, 360L, lift, false);
        reveal(binding.splashTitle, 500L, lift, false);
        reveal(binding.splashTagline, 680L, lift, false);
        reveal(binding.splashSkip, 900L, lift, false);
    }

    private void reveal(View view, long delay, float lift, boolean pop) {
        view.setAlpha(0f);
        view.setTranslationY(lift);
        if (pop) {
            view.setScaleX(0.84f);
            view.setScaleY(0.84f);
        }
        view.animate()
                .alpha(1f)
                .translationY(0f)
                .scaleX(1f)
                .scaleY(1f)
                .setStartDelay(delay)
                .setDuration(pop ? 720L : 620L)
                .setInterpolator(pop ? new OvershootInterpolator(1.1f) : new DecelerateInterpolator())
                .start();
    }

    private void openMenu() {
        if (leaving) return;
        leaving = true;
        handler.removeCallbacks(leave);

        startActivity(new Intent(this, MainActivity.class));
        overridePendingTransition(R.anim.activity_fade_in, R.anim.activity_fade_out);
        finish();
    }

    @Override
    protected void onDestroy() {
        handler.removeCallbacks(leave);
        binding = null;
        super.onDestroy();
    }
}
