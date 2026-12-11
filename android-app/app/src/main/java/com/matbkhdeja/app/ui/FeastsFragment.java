package com.matbkhdeja.app.ui;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.model.OrderLine;
import com.matbkhdeja.app.databinding.FragmentFeastsBinding;
import com.matbkhdeja.app.databinding.ItemCalcLineBinding;
import com.matbkhdeja.app.ui.adapter.FaqAdapter;
import com.matbkhdeja.app.ui.adapter.FeastAdapter;
import com.matbkhdeja.app.ui.viewmodel.AppViewModel;
import com.matbkhdeja.app.util.GuestCalculator;
import com.matbkhdeja.app.util.InAppMessage;
import com.matbkhdeja.app.util.Lang;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class FeastsFragment extends Fragment {

    private FragmentFeastsBinding binding;
    private AppViewModel viewModel;
    private FeastAdapter feastAdapter;
    private FaqAdapter faqAdapter;

    private final Map<String, MenuItemEntity> menu = new HashMap<>();
    private final List<OrderLine> suggestion = new ArrayList<>();
    private int guests = 6;
    private GuestCalculator.Occasion occasion = GuestCalculator.Occasion.FAMILY;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        binding = FragmentFeastsBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        viewModel = new ViewModelProvider(requireActivity()).get(AppViewModel.class);

        feastAdapter = new FeastAdapter(feast -> {
            List<OrderLine> lines = FeastAdapter.toLines(
                    feast, menu, Lang.isArabic(requireContext()));
            viewModel.addBundle(lines);
            InAppMessage.success(requireView(), getString(R.string.add_feast));
        });
        binding.feastList.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.feastList.setAdapter(feastAdapter);
        feastAdapter.submit(SeedData.feasts());

        faqAdapter = new FaqAdapter();
        binding.faqList.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.faqList.setAdapter(faqAdapter);
        faqAdapter.submit(SeedData.faqs());

        binding.calcSlider.addOnChangeListener((slider, value, fromUser) -> {
            guests = (int) value;
            rebuildSuggestion();
        });
        binding.calcChips.setOnCheckedStateChangeListener((group, checkedIds) -> {
            if (checkedIds.isEmpty()) return;
            int id = checkedIds.get(0);
            if (id == R.id.chip_friends) {
                occasion = GuestCalculator.Occasion.FRIENDS;
            } else if (id == R.id.chip_prep) {
                occasion = GuestCalculator.Occasion.PREP;
            } else {
                occasion = GuestCalculator.Occasion.FAMILY;
            }
            rebuildSuggestion();
        });

        viewModel.menu().observe(getViewLifecycleOwner(), items -> {
            menu.clear();
            if (items != null) {
                for (MenuItemEntity item : items) menu.put(item.id, item);
            }
            feastAdapter.setMenu(menu);
            rebuildSuggestion();
        });

        rebuildSuggestion();
    }

    private void rebuildSuggestion() {
        if (binding == null) return;

        binding.calcGuestsValue.setText(getString(R.string.calc_guests_value, guests));
        binding.calcSuggestion.removeAllViews();
        suggestion.clear();

        double total = 0;
        boolean arabic = Lang.isArabic(requireContext());
        for (GuestCalculator.Entry entry : GuestCalculator.recipe(occasion)) {
            MenuItemEntity item = menu.get(entry.itemId);
            if (item == null) continue;

            int qty = GuestCalculator.quantityFor(guests, entry.perGuests);
            boolean onWhatsApp = item.price == null;
            double unitPrice = onWhatsApp ? 0 : item.price;
            String name = arabic ? item.ar : item.en;

            suggestion.add(new OrderLine(
                    item.id,
                    name,
                    qty,
                    unitPrice,
                    unitPrice * qty,
                    onWhatsApp,
                    false
            ));
            total += unitPrice * qty;

            ItemCalcLineBinding line = ItemCalcLineBinding.inflate(
                    getLayoutInflater(), binding.calcSuggestion, false);
            line.calcLineName.setText(getString(R.string.calc_line_qty, qty, name));
            line.calcLinePrice.setText(onWhatsApp
                    ? getString(R.string.price_on_wa)
                    : Lang.money(requireContext(), unitPrice * qty));
            binding.calcSuggestion.addView(line.getRoot());
        }

        binding.calcTotal.setText(Lang.money(requireContext(), total));
        binding.calcAdd.setEnabled(!suggestion.isEmpty());
        binding.calcAdd.setOnClickListener(target -> {
            if (suggestion.isEmpty()) return;
            viewModel.addBundle(suggestion);
            InAppMessage.success(binding.getRoot(), getString(R.string.calc_add));
        });
    }

    @Override
    public void onDestroyView() {
        super.onDestroyView();
        binding = null;
    }
}
