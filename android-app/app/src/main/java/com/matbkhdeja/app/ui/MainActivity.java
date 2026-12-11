package com.matbkhdeja.app.ui;

import android.animation.Animator;
import android.animation.AnimatorListenerAdapter;
import android.animation.ValueAnimator;
import android.os.Bundle;
import android.view.View;
import android.view.ViewAnimationUtils;
import android.view.ViewGroup;
import android.view.animation.AccelerateDecelerateInterpolator;
import android.view.animation.DecelerateInterpolator;
import android.view.animation.OvershootInterpolator;
import android.widget.FrameLayout;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.fragment.app.Fragment;
import androidx.fragment.app.FragmentTransaction;
import androidx.lifecycle.ViewModelProvider;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.databinding.ActivityMainBinding;
import com.matbkhdeja.app.ui.viewmodel.AppViewModel;
import com.matbkhdeja.app.util.LangManager;
import com.matbkhdeja.app.util.ThemeManager;

import java.util.ArrayList;
import java.util.List;

public class MainActivity extends AppCompatActivity {

    private static final String STATE_TAB = "selected_tab";

    private ActivityMainBinding binding;
    private AppViewModel viewModel;
    private int selectedTab = R.id.nav_menu;
    private int lastBadgeCount = -1;
    private boolean navMeasured;
    private boolean switchingTheme;
    private boolean switchingLanguage;
    private ValueAnimator navFloat;
    private ValueAnimator ambientGold;
    private ValueAnimator ambientEmerald;

    private final int[] tabs = {
            R.id.nav_menu,
            R.id.nav_feasts,
            R.id.nav_cart,
            R.id.nav_prep
    };

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = ActivityMainBinding.inflate(getLayoutInflater());
        setContentView(binding.getRoot());

        boolean themeIn = ThemeManager.consumeReveal(this);
        boolean languageIn = LangManager.consumeTransition(this);

        viewModel = new ViewModelProvider(this).get(AppViewModel.class);

        if (savedInstanceState != null) {
            selectedTab = savedInstanceState.getInt(STATE_TAB, R.id.nav_menu);
        }

        wireNav();
        wireTopBar();

        showTab(selectedTab, savedInstanceState == null);

        if (themeIn || languageIn) {
            playContentIn();
        }

        startAmbientGlow();

        binding.navBar.post(() -> {
            navMeasured = true;
            updateNavVisuals();
            startNavFloat();
        });

        viewModel.summary().observe(this, summary -> {
            int count = summary == null ? 0 : summary.count;
            binding.navBadge.setText(count > 99
                    ? getString(R.string.cart_badge_more)
                    : String.valueOf(count));
            binding.navBadge.setVisibility(count > 0 ? View.VISIBLE : View.GONE);
            if (count > 0 && count != lastBadgeCount) {
                binding.navBadge.animate().cancel();
                binding.navBadge.setScaleX(0.55f);
                binding.navBadge.setScaleY(0.55f);
                binding.navBadge.setTranslationY(-dp(4));
                binding.navBadge.animate()
                        .scaleX(1f)
                        .scaleY(1f)
                        .translationY(0f)
                        .setDuration(280L)
                        .setInterpolator(new OvershootInterpolator(1.8f))
                        .start();
            }
            lastBadgeCount = count;
        });
    }

    private void wireNav() {
        binding.navMenu.setOnClickListener(view -> onTabClicked(R.id.nav_menu));
        binding.navFeasts.setOnClickListener(view -> onTabClicked(R.id.nav_feasts));
        binding.navCart.setOnClickListener(view -> onTabClicked(R.id.nav_cart));
        binding.navPrep.setOnClickListener(view -> onTabClicked(R.id.nav_prep));
    }

    private void wireTopBar() {
        binding.btnLanguage.setOnClickListener(view -> {
            if (switchingLanguage) return;
            switchingLanguage = true;

            View root = binding.getRoot();
            root.animate().cancel();
            root.animate()
                    .alpha(0f)
                    .scaleX(0.992f)
                    .scaleY(0.992f)
                    .setDuration(170L)
                    .setInterpolator(new DecelerateInterpolator())
                    .withEndAction(() -> LangManager.toggle(this))
                    .start();

            // If the locale switch is already satisfied and no rebuild happens,
            // bring the screen back instead of leaving it faded out.
            root.postDelayed(() -> {
                if (isFinishing() || isDestroyed()) return;
                if (binding != null && binding.getRoot().getAlpha() < 0.5f) {
                    binding.getRoot().animate().alpha(1f).scaleX(1f).scaleY(1f)
                            .setDuration(220L).start();
                }
            }, 900L);
        });

        binding.btnTheme.setOnClickListener(view -> {
            if (switchingTheme) return;
            switchingTheme = true;
            boolean goingDark = !ThemeManager.isDark(this);
            view.animate().rotationBy(goingDark ? 180f : -180f)
                    .setDuration(240L)
                    .start();
            wipeTheme(view, goingDark);
        });

        refreshThemeButton();
    }

    /**
     * A target-coloured circle grows out of the sun/moon button, covers the
     * screen, and only then swaps the palette. No white flash, no snap.
     */
    private void wipeTheme(View anchor, boolean goingDark) {
        FrameLayout root = binding.getRoot();
        View overlay = new View(this);
        overlay.setBackgroundColor(getColor(
                goingDark ? R.color.theme_target_dark : R.color.theme_target_light));
        root.addView(overlay, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT));

        overlay.post(() -> {
            int[] anchorAt = new int[2];
            anchor.getLocationInWindow(anchorAt);
            int[] rootAt = new int[2];
            root.getLocationInWindow(rootAt);

            float cx = anchorAt[0] - rootAt[0] + anchor.getWidth() / 2f;
            float cy = anchorAt[1] - rootAt[1] + anchor.getHeight() / 2f;
            float radius = (float) Math.hypot(
                    Math.max(cx, root.getWidth() - cx),
                    Math.max(cy, root.getHeight() - cy));

            overlay.setVisibility(View.INVISIBLE);
            Animator reveal = ViewAnimationUtils.createCircularReveal(
                    overlay, Math.round(cx), Math.round(cy), 0f, radius);
            reveal.setDuration(440L);
            reveal.setInterpolator(new DecelerateInterpolator(1.4f));
            reveal.addListener(new AnimatorListenerAdapter() {
                @Override
                public void onAnimationStart(Animator animation) {
                    overlay.setVisibility(View.VISIBLE);
                }

                @Override
                public void onAnimationEnd(Animator animation) {
                    ThemeManager.toggle(MainActivity.this);
                }
            });
            reveal.start();

            // Safety net for the rare case the configuration is already correct.
            overlay.postDelayed(() -> {
                if (overlay.getParent() == null) return;
                overlay.animate().alpha(0f).setDuration(220L)
                        .withEndAction(() -> {
                            ViewGroup parent = (ViewGroup) overlay.getParent();
                            if (parent != null) parent.removeView(overlay);
                        })
                        .start();
                if (binding != null) refreshThemeButton();
            }, 850L);
        });
    }

    private void playContentIn() {
        View root = binding.getRoot();
        root.setAlpha(0f);
        root.setScaleX(0.992f);
        root.setScaleY(0.992f);
        root.post(() -> root.animate()
                .alpha(1f)
                .scaleX(1f)
                .scaleY(1f)
                .setDuration(320L)
                .setInterpolator(new DecelerateInterpolator())
                .start());
    }

    private void startAmbientGlow() {
        ambientGold = ValueAnimator.ofFloat(0f, 1f);
        ambientGold.setDuration(9000L);
        ambientGold.setRepeatMode(ValueAnimator.REVERSE);
        ambientGold.setRepeatCount(ValueAnimator.INFINITE);
        ambientGold.setInterpolator(new AccelerateDecelerateInterpolator());
        ambientGold.addUpdateListener(animation -> {
            float t = (float) animation.getAnimatedValue();
            binding.ambientGlowA.setTranslationX(dp(96) + dp(28) * t);
            binding.ambientGlowA.setTranslationY(-dp(118) + dp(22) * t);
            binding.ambientGlowA.setScaleX(1f + 0.14f * t);
            binding.ambientGlowA.setScaleY(1f + 0.14f * t);
            binding.ambientGlowA.setAlpha(0.7f + 0.22f * t);
        });
        ambientGold.start();

        ambientEmerald = ValueAnimator.ofFloat(0f, 1f);
        ambientEmerald.setDuration(11000L);
        ambientEmerald.setRepeatMode(ValueAnimator.REVERSE);
        ambientEmerald.setRepeatCount(ValueAnimator.INFINITE);
        ambientEmerald.setInterpolator(new AccelerateDecelerateInterpolator());
        ambientEmerald.addUpdateListener(animation -> {
            float t = (float) animation.getAnimatedValue();
            binding.ambientGlowB.setTranslationX(-dp(104) - dp(28) * t);
            binding.ambientGlowB.setTranslationY(dp(86) + dp(24) * t);
            binding.ambientGlowB.setScaleX(1f + 0.1f * t);
            binding.ambientGlowB.setScaleY(1f + 0.1f * t);
            binding.ambientGlowB.setAlpha(0.55f + 0.17f * t);
        });
        ambientEmerald.start();
    }

    private void startNavFloat() {
        if (navFloat != null) return;
        navFloat = ValueAnimator.ofFloat(0f, -dp(4));
        navFloat.setDuration(2600L);
        navFloat.setRepeatMode(ValueAnimator.REVERSE);
        navFloat.setRepeatCount(ValueAnimator.INFINITE);
        navFloat.setInterpolator(new AccelerateDecelerateInterpolator());
        navFloat.addUpdateListener(animation ->
                binding.navShell.setTranslationY((float) animation.getAnimatedValue()));
        navFloat.start();
    }

    private void refreshThemeButton() {
        boolean dark = ThemeManager.isDark(this);
        binding.btnTheme.setImageResource(dark ? R.drawable.ic_sun : R.drawable.ic_moon);
        binding.btnTheme.setContentDescription(getString(
                dark ? R.string.cd_theme_light : R.string.cd_theme_dark));
    }

    private void onTabClicked(int itemId) {
        if (itemId == selectedTab) {
            pulseTab(itemId);
            return;
        }
        showTab(itemId, true);
    }

    public void selectTab(int itemId) {
        if (itemId == selectedTab) {
            pulseTab(itemId);
            return;
        }
        showTab(itemId, true);
    }

    private void showTab(int itemId, boolean animate) {
        selectedTab = itemId;

        Fragment target = getSupportFragmentManager().findFragmentByTag(tagFor(itemId));
        if (target == null) {
            target = createFragment(itemId);
        }
        if (target == null) return;

        FragmentTransaction transaction = getSupportFragmentManager().beginTransaction();
        if (animate) {
            transaction.setCustomAnimations(
                    R.anim.tab_enter,
                    R.anim.tab_exit,
                    R.anim.tab_enter,
                    R.anim.tab_exit);
        }
        for (Fragment fragment : getSupportFragmentManager().getFragments()) {
            if (fragment != target && !fragment.isHidden()) {
                transaction.hide(fragment);
            }
        }
        if (target.isAdded()) {
            transaction.show(target);
        } else {
            transaction.add(R.id.fragment_container, target, tagFor(itemId));
        }
        transaction.commit();

        updateNavVisuals();
    }

    private Fragment createFragment(int itemId) {
        if (itemId == R.id.nav_feasts) return new FeastsFragment();
        if (itemId == R.id.nav_cart) return new CartFragment();
        if (itemId == R.id.nav_prep) return new PrepFragment();
        return new MenuFragment();
    }

    private String tagFor(int itemId) {
        return "tab:" + itemId;
    }

    private void updateNavVisuals() {
        if (binding == null) return;

        int activeColor = getColor(R.color.gold);
        int idleColor = getColor(R.color.on_surface_muted);

        List<Integer> idleTabs = new ArrayList<>();
        for (int id : tabs) {
            if (id != selectedTab) idleTabs.add(id);
        }

        for (int id : idleTabs) {
            tintTab(id, idleColor);
            iconFor(id).animate().scaleX(1f).scaleY(1f).setDuration(160L).start();
        }

        tintTab(selectedTab, activeColor);
        View activeIcon = iconFor(selectedTab);
        activeIcon.animate().cancel();
        activeIcon.setScaleX(1f);
        activeIcon.setScaleY(1f);
        activeIcon.animate()
                .scaleX(1.16f)
                .scaleY(1.16f)
                .setDuration(320L)
                .setInterpolator(new OvershootInterpolator(1.6f))
                .start();

        moveIndicator();
    }

    private void tintTab(int id, int color) {
        iconFor(id).setColorFilter(color);
        labelFor(id).setTextColor(color);
    }

    private ImageView iconFor(int id) {
        if (id == R.id.nav_feasts) return binding.navIconFeasts;
        if (id == R.id.nav_cart) return binding.navIconCart;
        if (id == R.id.nav_prep) return binding.navIconPrep;
        return binding.navIconMenu;
    }

    private TextView labelFor(int id) {
        if (id == R.id.nav_feasts) return binding.navLabelFeasts;
        if (id == R.id.nav_cart) return binding.navLabelCart;
        if (id == R.id.nav_prep) return binding.navLabelPrep;
        return binding.navLabelMenu;
    }

    private void moveIndicator() {
        if (!navMeasured) return;
        View item = binding.navBar.findViewById(selectedTab);
        if (item == null || item.getWidth() == 0) return;

        float target = item.getX() + (item.getWidth() - binding.navIndicator.getWidth()) / 2f;
        binding.navIndicator.animate()
                .translationX(target - binding.navIndicator.getLeft())
                .setDuration(340L)
                .setInterpolator(new OvershootInterpolator(1.1f))
                .start();
    }

    private void pulseTab(int itemId) {
        View icon = iconFor(itemId);
        icon.animate().cancel();
        icon.setScaleX(1.16f);
        icon.setScaleY(1.16f);
        icon.animate()
                .scaleX(1f)
                .scaleY(1f)
                .setDuration(260L)
                .setInterpolator(new OvershootInterpolator(2f))
                .start();
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    protected void onSaveInstanceState(@NonNull Bundle outState) {
        outState.putInt(STATE_TAB, selectedTab);
        super.onSaveInstanceState(outState);
    }

    @Override
    protected void onDestroy() {
        if (navFloat != null) navFloat.cancel();
        if (ambientGold != null) ambientGold.cancel();
        if (ambientEmerald != null) ambientEmerald.cancel();
        if (binding != null) {
            binding.navShell.animate().cancel();
            binding.navBadge.animate().cancel();
        }
        super.onDestroy();
    }
}
