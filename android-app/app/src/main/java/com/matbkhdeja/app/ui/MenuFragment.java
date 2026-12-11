package com.matbkhdeja.app.ui;

import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;

import com.google.android.material.chip.Chip;
import com.google.android.material.chip.ChipGroup;
import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.CartItemEntity;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.db.OrderEntity;
import com.matbkhdeja.app.data.model.Category;
import com.matbkhdeja.app.databinding.FragmentMenuBinding;
import com.matbkhdeja.app.databinding.ItemMenuBinding;
import com.matbkhdeja.app.databinding.ItemMenuSectionBinding;
import com.matbkhdeja.app.ui.adapter.MenuRowBinder;
import com.matbkhdeja.app.ui.viewmodel.AppViewModel;
import com.matbkhdeja.app.util.Booking;
import com.matbkhdeja.app.util.InAppMessage;
import com.matbkhdeja.app.util.Lang;
import com.matbkhdeja.app.util.WhatsAppOrder;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;

public class MenuFragment extends Fragment {

    private FragmentMenuBinding binding;
    private AppViewModel viewModel;

    private final List<MenuItemEntity> everything = new ArrayList<>();
    private final Map<String, Integer> cartQty = new HashMap<>();
    private final Map<String, Section> sections = new LinkedHashMap<>();
    private final Set<String> expanded = new HashSet<>();
    private final List<Row> rows = new ArrayList<>();

    private String activeCategory;
    private String query = "";
    private Chip allChip;

    private final MenuRowBinder.Listener addListener = item -> {
        viewModel.addToCart(item.id);
        String name = Lang.pick(requireContext(), item.ar, item.en);
        InAppMessage.success(requireView(), name + " · " + getString(R.string.in_cart));
    };

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        binding = FragmentMenuBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        viewModel = new ViewModelProvider(requireActivity()).get(AppViewModel.class);

        buildSections();
        buildCategoryChips();
        wireSearch();
        wireHero();

        viewModel.menu().observe(getViewLifecycleOwner(), items -> {
            everything.clear();
            if (items != null) everything.addAll(items);
            applyFilter();
        });
        viewModel.cartRows().observe(getViewLifecycleOwner(), cart -> {
            cartQty.clear();
            if (cart != null) {
                for (CartItemEntity row : cart) cartQty.put(row.itemId, row.qty);
            }
            refreshQuantities();
        });
        viewModel.orders().observe(getViewLifecycleOwner(), this::renderReadiness);
    }

    private void buildSections() {
        binding.menuSections.removeAllViews();
        sections.clear();

        for (Category category : SeedData.categories()) {
            ItemMenuSectionBinding section = ItemMenuSectionBinding.inflate(
                    getLayoutInflater(), binding.menuSections, false);
            section.sectionTitle.setText(Lang.pick(requireContext(), category.ar, category.en));
            section.sectionCount.setText(getString(R.string.menu_count, 0));
            section.sectionBody.setVisibility(View.GONE);
            section.sectionChevron.setRotation(0f);
            section.sectionRoot.setVisibility(View.GONE);
            section.sectionHeader.setContentDescription(section.sectionTitle.getText());
            section.sectionHeader.setOnClickListener(target -> toggleSection(category.id));

            sections.put(category.id, new Section(category.id, section));
            binding.menuSections.addView(section.getRoot());
        }
    }

    private void wireHero() {
        binding.heroDeadline.setText(getString(
                R.string.hero_deadline,
                Lang.prettyDate(requireContext(), Booking.minPickupIso(System.currentTimeMillis()))
        ));

        binding.btnExplore.setOnClickListener(target ->
                binding.menuScroll.smoothScrollTo(0, binding.menuSections.getTop() - dp(24)));

        binding.btnHeroWhatsapp.setOnClickListener(target -> {
            boolean opened = WhatsAppOrder.openWhatsApp(
                    requireContext(), getString(R.string.wa_general_message));
            if (!opened) {
                InAppMessage.error(requireView(), getString(
                        R.string.whatsapp_missing, SeedData.PHONE_DISPLAY));
            }
        });

        binding.btnClearSearch.setOnClickListener(target -> resetFilters());
    }

    private void wireSearch() {
        binding.searchInput.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence text, int start, int count, int after) {
            }

            @Override
            public void onTextChanged(CharSequence text, int start, int before, int count) {
            }

            @Override
            public void afterTextChanged(Editable editable) {
                query = editable == null ? "" : editable.toString().trim().toLowerCase(Locale.ROOT);
                applyFilter();
            }
        });
    }

    private void buildCategoryChips() {
        ChipGroup group = binding.chipGroup;
        group.removeAllViews();
        allChip = createChip(getString(R.string.filter_all), "");
        group.addView(allChip);
        allChip.setChecked(true);

        for (Category category : SeedData.categories()) {
            group.addView(createChip(
                    Lang.pick(requireContext(), category.ar, category.en), category.id));
        }

        group.setOnCheckedStateChangeListener((chipGroup, checkedIds) -> {
            if (checkedIds.isEmpty()) {
                activeCategory = null;
            } else {
                View checked = chipGroup.findViewById(checkedIds.get(0));
                Object tag = checked == null ? null : checked.getTag();
                activeCategory = tag == null || tag.toString().isEmpty() ? null : tag.toString();
            }
            applyFilter();
            scrollToActiveSection();
        });
    }

    private Chip createChip(String label, String categoryId) {
        Chip chip = new Chip(requireContext());
        chip.setId(View.generateViewId());
        chip.setText(label);
        chip.setCheckable(true);
        chip.setTag(categoryId);
        return chip;
    }

    private void applyFilter() {
        if (binding == null) return;

        boolean forceOpen = !query.isEmpty() || activeCategory != null;
        int matches = 0;
        rows.clear();

        for (Section section : sections.values()) {
            List<MenuItemEntity> found = new ArrayList<>();
            for (MenuItemEntity item : everything) {
                if (!section.categoryId.equals(item.category)) continue;
                if (!query.isEmpty()) {
                    String haystack = (item.ar + " " + item.en).toLowerCase(Locale.ROOT);
                    if (!haystack.contains(query)) continue;
                }
                found.add(item);
            }

            section.binding.sectionBody.removeAllViews();
            section.rows.clear();

            for (MenuItemEntity item : found) {
                ItemMenuBinding row = ItemMenuBinding.inflate(
                        getLayoutInflater(), section.binding.sectionBody, false);
                MenuRowBinder.bind(row, item, cartQty.getOrDefault(item.id, 0), addListener);
                section.binding.sectionBody.addView(row.getRoot());

                Row holder = new Row(item, row);
                section.rows.add(holder);
                rows.add(holder);
            }

            boolean visible = !found.isEmpty();
            section.binding.sectionRoot.setVisibility(visible ? View.VISIBLE : View.GONE);
            if (visible) {
                matches += found.size();
                section.binding.sectionCount.setText(getString(R.string.menu_count, found.size()));
                applySectionState(section, forceOpen || expanded.contains(section.categoryId), false);
            }
        }

        binding.menuCount.setText(getString(R.string.menu_count, matches));

        boolean filteredOut = !everything.isEmpty() && matches == 0;
        binding.menuEmpty.setVisibility(filteredOut ? View.VISIBLE : View.GONE);
        binding.btnClearSearch.setVisibility(filteredOut ? View.VISIBLE : View.GONE);
    }

    private void refreshQuantities() {
        if (binding == null) return;
        for (Row row : rows) {
            MenuRowBinder.bind(row.binding, row.item,
                    cartQty.getOrDefault(row.item.id, 0), addListener);
        }
    }

    private void toggleSection(String categoryId) {
        Section section = sections.get(categoryId);
        if (section == null || section.binding.sectionRoot.getVisibility() != View.VISIBLE) return;

        boolean open = expanded.contains(categoryId);
        if (open) {
            expanded.remove(categoryId);
        } else {
            expanded.add(categoryId);
        }
        applySectionState(section, !open, true);
    }

    private void applySectionState(Section section, boolean open, boolean animate) {
        android.view.ViewGroup body = section.binding.sectionBody;
        View chevron = section.binding.sectionChevron;
        body.animate().cancel();
        chevron.animate().cancel();

        if (!animate) {
            resetRows(body);
            body.setAlpha(1f);
            body.setTranslationY(0f);
            body.setVisibility(open ? View.VISIBLE : View.GONE);
            chevron.setRotation(open ? 90f : 0f);
            return;
        }

        chevron.animate()
                .rotation(open ? 90f : 0f)
                .setDuration(240L)
                .setInterpolator(new android.view.animation.DecelerateInterpolator())
                .start();

        if (open) {
            prepareRows(body);
            android.transition.TransitionManager.beginDelayedTransition(
                    section.binding.sectionRoot,
                    new android.transition.AutoTransition().setDuration(250L));
            body.setVisibility(View.VISIBLE);

            int index = 0;
            for (int i = 0; i < body.getChildCount(); i++) {
                View child = body.getChildAt(i);
                child.animate()
                        .alpha(1f)
                        .translationY(0f)
                        .setStartDelay(50L + index * 24L)
                        .setDuration(240L)
                        .setInterpolator(new android.view.animation.DecelerateInterpolator())
                        .start();
                index++;
            }
        } else {
            android.transition.TransitionManager.beginDelayedTransition(
                    section.binding.sectionRoot,
                    new android.transition.AutoTransition().setDuration(220L));
            body.setVisibility(View.GONE);
            section.binding.sectionRoot.postDelayed(() -> {
                if (!expanded.contains(section.categoryId)) resetRows(body);
            }, 260L);
        }
    }

    private void prepareRows(android.view.ViewGroup body) {
        for (int i = 0; i < body.getChildCount(); i++) {
            View child = body.getChildAt(i);
            child.animate().cancel();
            child.setAlpha(0f);
            child.setTranslationY(-dp(8));
        }
    }

    private void resetRows(android.view.ViewGroup body) {
        for (int i = 0; i < body.getChildCount(); i++) {
            View child = body.getChildAt(i);
            child.animate().cancel();
            child.setAlpha(1f);
            child.setTranslationY(0f);
        }
    }

    private void resetFilters() {
        expanded.clear();
        activeCategory = null;
        binding.searchInput.setText("");
        if (allChip != null) allChip.setChecked(true);
        applyFilter();
        binding.menuScroll.smoothScrollTo(0, binding.menuSections.getTop() - dp(24));
    }

    private void scrollToActiveSection() {
        if (activeCategory == null) return;
        Section section = sections.get(activeCategory);
        if (section == null) return;
        binding.menuScroll.post(() -> binding.menuScroll.smoothScrollTo(
                0,
                binding.menuSections.getTop() + section.binding.sectionRoot.getTop() - dp(18)));
    }

    private void renderReadiness(List<OrderEntity> orders) {
        if (binding == null) return;

        long now = System.currentTimeMillis();
        long horizon = now + 7L * 24L * 60L * 60L * 1000L;
        int upcoming = 0;
        if (orders != null) {
            for (OrderEntity order : orders) {
                long pickup = Booking.pickupAtMillis(order.pickupDate, order.pickupTime);
                if (pickup >= now && pickup <= horizon) upcoming++;
            }
        }

        int labelRes;
        int colorRes;
        int dotRes;
        if (upcoming >= 6) {
            labelRes = R.string.readiness_full;
            colorRes = R.color.danger;
            dotRes = R.drawable.bg_dot_red;
        } else if (upcoming >= 3) {
            labelRes = R.string.readiness_limited;
            colorRes = R.color.gold_accent;
            dotRes = R.drawable.bg_dot_gold;
        } else {
            labelRes = R.string.readiness_open;
            colorRes = R.color.success;
            dotRes = R.drawable.bg_dot_green;
        }
        binding.readinessLabel.setText(labelRes);
        binding.readinessLabel.setTextColor(requireContext().getColor(colorRes));
        binding.readinessDot.setBackgroundResource(dotRes);
    }

    private int dp(int value) {
        return Math.round(value * getResources().getDisplayMetrics().density);
    }

    @Override
    public void onDestroyView() {
        super.onDestroyView();
        binding = null;
    }

    private static class Section {
        final String categoryId;
        final ItemMenuSectionBinding binding;
        final List<Row> rows = new ArrayList<>();

        Section(String categoryId, ItemMenuSectionBinding binding) {
            this.categoryId = categoryId;
            this.binding = binding;
        }
    }

    private static class Row {
        final MenuItemEntity item;
        final ItemMenuBinding binding;

        Row(MenuItemEntity item, ItemMenuBinding binding) {
            this.item = item;
            this.binding = binding;
        }
    }
}
