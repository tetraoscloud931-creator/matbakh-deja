package com.matbkhdeja.app.ui;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ArrayAdapter;
import android.widget.EditText;


import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;

import com.google.android.material.datepicker.MaterialDatePicker;
import com.google.android.material.dialog.MaterialAlertDialogBuilder;
import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.CartItemEntity;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.model.CartSummary;
import com.matbkhdeja.app.data.model.CustomerDetails;
import com.matbkhdeja.app.databinding.FragmentCartBinding;
import com.matbkhdeja.app.ui.adapter.CartAdapter;
import com.matbkhdeja.app.ui.viewmodel.AppViewModel;
import com.matbkhdeja.app.util.Booking;
import com.matbkhdeja.app.util.InAppMessage;
import com.matbkhdeja.app.util.Lang;
import com.matbkhdeja.app.util.LangManager;
import com.matbkhdeja.app.util.WhatsAppOrder;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class CartFragment extends Fragment {

    private static final String KEY_NAME = "last_name";
    private static final String KEY_PHONE = "last_phone";
    private static final String KEY_AREA = "last_area";

    private FragmentCartBinding binding;
    private AppViewModel viewModel;
    private CartAdapter adapter;

    private final Map<String, MenuItemEntity> menu = new HashMap<>();
    private List<CartItemEntity> cartRows = new ArrayList<>();
    private CartSummary summary = CartSummary.empty();
    private String pickupIso = "";
    private boolean awaitingSave = false;

    private double displayedTotal = -1;
    private double targetTotal = -1;
    private int displayedCount = -1;
    private int totalVersion;
    private android.animation.ValueAnimator totalAnimator;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container,
                             @Nullable Bundle savedInstanceState) {
        binding = FragmentCartBinding.inflate(inflater, container, false);
        return binding.getRoot();
    }

    @Override
    public void onViewCreated(@NonNull View view, @Nullable Bundle savedInstanceState) {
        viewModel = new ViewModelProvider(requireActivity()).get(AppViewModel.class);

        adapter = new CartAdapter(new CartAdapter.Listener() {
            @Override
            public void onPlus(CartItemEntity row) {
                viewModel.setQty(row.itemId, row.qty + 1);
            }

            @Override
            public void onMinus(CartItemEntity row) {
                viewModel.setQty(row.itemId, row.qty - 1);
            }

            @Override
            public void onDelete(CartItemEntity row) {
                viewModel.setQty(row.itemId, 0);
            }

            @Override
            public void onNuts(CartItemEntity row, boolean checked) {
                viewModel.toggleNuts(row.itemId);
            }
        });
        binding.cartList.setLayoutManager(new LinearLayoutManager(requireContext()));
        binding.cartList.setAdapter(adapter);

        ArrayAdapter<String> areas = new ArrayAdapter<>(
                requireContext(), R.layout.item_dropdown, SeedData.CAIRO_AREAS);
        binding.areaInput.setAdapter(areas);

        binding.dateHint.setText(Booking.dateHint(requireContext()));
        binding.dateInput.setOnClickListener(target -> showDatePicker());
        binding.dateLayout.setEndIconOnClickListener(target -> showDatePicker());

        binding.btnEmptyMenu.setOnClickListener(target ->
                ((MainActivity) requireActivity()).selectTab(R.id.nav_menu));
        binding.btnClearCart.setOnClickListener(target -> confirmClearCart());
        binding.btnSendWa.setOnClickListener(target -> sendOnWhatsApp());
        binding.btnSaveOrder.setOnClickListener(target -> saveOrder());
        binding.btnCopySummary.setOnClickListener(target -> copySummary());

        restoreDetails();
        renderCart();

        viewModel.menu().observe(getViewLifecycleOwner(), items -> {
            menu.clear();
            if (items != null) {
                for (MenuItemEntity item : items) menu.put(item.id, item);
            }
            renderCart();
        });
        viewModel.cartRows().observe(getViewLifecycleOwner(), rows -> {
            cartRows = rows == null ? new ArrayList<>() : new ArrayList<>(rows);
            renderCart();
        });
        viewModel.summary().observe(getViewLifecycleOwner(), current -> {
            summary = current == null ? CartSummary.empty() : current;
            renderCart();
        });
        viewModel.saveResult().observe(getViewLifecycleOwner(), saved -> {
            if (!awaitingSave || saved == null) return;
            awaitingSave = false;
            if (saved) {
                persistDetails(collectDetails());
                InAppMessage.success(requireView(), getString(R.string.order_saved));
                pickupIso = "";
                binding.dateInput.setText("");
                binding.notesInput.setText("");
                ((MainActivity) requireActivity()).selectTab(R.id.nav_prep);
            } else {
                InAppMessage.error(requireView(), getString(R.string.order_save_failed));
            }
        });
    }

    private void renderCart() {
        if (binding == null) return;

        adapter.submit(cartRows, menu);

        boolean empty = summary.count == 0;
        binding.cartEmptyCard.setVisibility(empty ? View.VISIBLE : View.GONE);
        binding.cartList.setVisibility(empty ? View.GONE : View.VISIBLE);
        binding.btnClearCart.setVisibility(empty ? View.GONE : View.VISIBLE);
        binding.summaryCard.setVisibility(empty ? View.GONE : View.VISIBLE);

        binding.summaryCount.setText(getString(R.string.cart_items_count, summary.count));
        if (displayedCount >= 0 && summary.count != displayedCount) {
            binding.summaryCount.animate().cancel();
            binding.summaryCount.setAlpha(0.35f);
            binding.summaryCount.animate().alpha(1f).setDuration(300L).start();
        }
        displayedCount = summary.count;

        animateTotal(summary.total, summary.hasQuoteItems);
    }

    private String totalText(double value, boolean quote) {
        String money = Lang.money(requireContext(), value);
        return quote ? getString(R.string.total_with_quote, money) : money;
    }

    /**
     * The total counts toward its new value instead of jumping, and flashes
     * green when it grows or red when a line comes off the order.
     */
    private void animateTotal(double total, boolean quote) {
        if (binding.summaryCard.getVisibility() != View.VISIBLE) {
            totalVersion++; // invalidate in-flight listeners first
            if (totalAnimator != null) {
                totalAnimator.cancel();
                totalAnimator = null;
            }
            binding.summaryTotal.animate().cancel();
            displayedTotal = -1;
            targetTotal = -1;
            binding.summaryTotal.setTextColor(requireContext().getColor(R.color.success));
            binding.summaryTotal.setScaleX(1f);
            binding.summaryTotal.setScaleY(1f);
            return;
        }

        if (displayedTotal < 0) {
            displayedTotal = total;
            targetTotal = total;
            binding.summaryTotal.setText(totalText(total, quote));
            return;
        }

        if (Math.abs(total - targetTotal) < 0.5) return;

        double from = displayedTotal;
        targetTotal = total;
        boolean up = total >= from;
        int flash = requireContext().getColor(up ? R.color.success : R.color.danger);
        int base = requireContext().getColor(R.color.success);
        int version = ++totalVersion; // invalidate in-flight listeners first

        if (totalAnimator != null) totalAnimator.cancel();
        binding.summaryTotal.animate().cancel();
        binding.summaryTotal.setTextColor(flash);
        binding.summaryTotal.setScaleX(1f);
        binding.summaryTotal.setScaleY(1f);

        totalAnimator = android.animation.ValueAnimator.ofFloat((float) from, (float) total);
        totalAnimator.setDuration(460L);
        totalAnimator.setInterpolator(new android.view.animation.DecelerateInterpolator());
        totalAnimator.addUpdateListener(animation -> {
            if (binding == null || version != totalVersion) return;
            double value = (double) (float) animation.getAnimatedValue();
            displayedTotal = value;
            binding.summaryTotal.setText(totalText(value, quote));
        });
        totalAnimator.addListener(new android.animation.AnimatorListenerAdapter() {
            @Override
            public void onAnimationCancel(android.animation.Animator animation) {
                // version check on end already ignores stale callbacks
            }

            @Override
            public void onAnimationEnd(android.animation.Animator animation) {
                if (binding == null || version != totalVersion) return;
                displayedTotal = total;
                binding.summaryTotal.setText(totalText(total, quote));
                // let the final number read, then settle back to the resting tint
                binding.summaryTotal.postDelayed(() -> {
                    if (binding != null && version == totalVersion) {
                        binding.summaryTotal.setTextColor(base);
                    }
                }, 260L);
            }
        });

        binding.summaryTotal.animate()
                .setStartDelay(0L)
                .scaleX(up ? 1.06f : 0.96f)
                .scaleY(up ? 1.06f : 0.96f)
                .setDuration(130L)
                .withEndAction(() -> {
                    if (binding != null && version == totalVersion) {
                        binding.summaryTotal.animate()
                                .setStartDelay(0L)
                                .scaleX(1f)
                                .scaleY(1f)
                                .setDuration(220L)
                                .start();
                    }
                })
                .start();

        totalAnimator.start();
    }

    private void showDatePicker() {
        long now = System.currentTimeMillis();
        String minIso = Booking.minPickupIso(now);
        long minMillis = startOfDay(minIso);

        long selected = startOfDay(pickupIso.isEmpty() ? minIso : pickupIso);
        if (selected < minMillis) selected = minMillis;

        MaterialDatePicker<Long> picker = MaterialDatePicker.Builder.datePicker()
                .setTitleText(getString(R.string.select_date))
                .setSelection(selected)
                .build();

        picker.addOnPositiveButtonClickListener(selection -> {
            if (selection == null) return;
            String iso = isoFromUtc(selection);
            if (!Booking.isPickupDateValid(iso, System.currentTimeMillis())) {
                InAppMessage.error(requireView(), getString(R.string.date_invalid));
                return;
            }
            pickupIso = iso;
            binding.dateInput.setText(Lang.prettyDate(requireContext(), iso));
        });
        picker.show(getParentFragmentManager(), "pickup_date");
    }

    private long startOfDay(String iso) {
        try {
            java.text.SimpleDateFormat format = new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US);
            format.setTimeZone(java.util.TimeZone.getTimeZone("UTC"));
            java.util.Date date = format.parse(iso);
            return date == null ? System.currentTimeMillis() : date.getTime();
        } catch (Exception failure) {
            return System.currentTimeMillis();
        }
    }

    private String isoFromUtc(long utcMillis) {
        java.text.SimpleDateFormat format = new java.text.SimpleDateFormat("yyyy-MM-dd", Locale.US);
        format.setTimeZone(java.util.TimeZone.getTimeZone("UTC"));
        return format.format(new java.util.Date(utcMillis));
    }

    private void sendOnWhatsApp() {
        if (!validate()) return;

        CustomerDetails details = collectDetails();
        String message = WhatsAppOrder.buildMessage(
                requireContext(), summary.lines, details, summary.total, SeedData.DEFAULT_WA_TEMPLATE);
        boolean opened = WhatsAppOrder.openWhatsApp(requireContext(), message);
        if (opened) {
            persistDetails(details);
            InAppMessage.info(requireView(),
                    getString(R.string.whatsapp_fallback, SeedData.PHONE_DISPLAY));
        } else {
            String fallback = getString(R.string.whatsapp_missing, SeedData.PHONE_DISPLAY);
            InAppMessage.error(requireView(), fallback);
        }
    }

    private void saveOrder() {
        if (!validate()) return;
        awaitingSave = true;
        viewModel.saveOrder(collectDetails(), summary);
    }

    private void copySummary() {
        CustomerDetails details = collectDetails();
        String message = WhatsAppOrder.buildMessage(
                requireContext(), summary.lines, details, summary.total, SeedData.DEFAULT_WA_TEMPLATE);
        ClipboardManager clipboard = (ClipboardManager) requireContext()
                .getSystemService(Context.CLIPBOARD_SERVICE);
        clipboard.setPrimaryClip(ClipData.newPlainText(getString(R.string.cart_title), message));
        InAppMessage.success(requireView(), getString(R.string.copied));
    }

    private boolean validate() {
        CustomerDetails details = collectDetails();
        if (!details.hasRequiredFields()) {
            InAppMessage.error(requireView(), getString(R.string.need_name));
            return false;
        }
        if (pickupIso.isEmpty()) {
            InAppMessage.error(requireView(), getString(R.string.need_date));
            return false;
        }
        if (!Booking.isPickupDateValid(pickupIso, System.currentTimeMillis())) {
            InAppMessage.error(requireView(), getString(R.string.date_invalid));
            return false;
        }
        if (summary.lines.isEmpty() && details.notes.isEmpty()) {
            InAppMessage.error(requireView(), getString(R.string.need_item));
            return false;
        }
        return true;
    }

    private CustomerDetails collectDetails() {
        CustomerDetails details = new CustomerDetails();
        details.name = text(binding.nameInput);
        details.phone = text(binding.phoneInput);
        details.area = text(binding.areaInput);
        details.date = pickupIso;
        details.time = selectedSlot();
        details.notes = text(binding.notesInput);
        return details;
    }

    private String selectedSlot() {
        int checked = binding.timeChips.getCheckedChipId();
        if (checked == R.id.time_morning) return "morning";
        if (checked == R.id.time_evening) return "evening";
        if (checked == R.id.time_night) return "night";
        if (checked == R.id.time_afternoon) return "afternoon";
        return "";
    }

    private String text(EditText field) {
        return field.getText() == null ? "" : field.getText().toString().trim();
    }

    private void confirmClearCart() {
        new MaterialAlertDialogBuilder(requireContext())
                .setTitle(R.string.clear_cart_confirm_title)
                .setMessage(R.string.clear_cart_confirm_body)
                .setNegativeButton(R.string.cancel, null)
                .setPositiveButton(R.string.confirm, (dialog, which) -> viewModel.clearCart())
                .show();
    }

    private void persistDetails(CustomerDetails details) {
        SharedPreferences prefs = LangManager.prefs(requireContext());
        prefs.edit()
                .putString(KEY_NAME, details.name)
                .putString(KEY_PHONE, details.phone)
                .putString(KEY_AREA, details.area)
                .apply();
    }

    private void restoreDetails() {
        SharedPreferences prefs = LangManager.prefs(requireContext());
        binding.nameInput.setText(prefs.getString(KEY_NAME, ""));
        binding.phoneInput.setText(prefs.getString(KEY_PHONE, ""));
        binding.areaInput.setText(prefs.getString(KEY_AREA, ""), false);
    }

    @Override
    public void onDestroyView() {
        if (totalAnimator != null) {
            totalAnimator.cancel();
            totalAnimator = null;
        }
        if (binding != null) {
            binding.summaryTotal.animate().cancel();
            binding.summaryCount.animate().cancel();
        }
        super.onDestroyView();
        binding = null;
    }
}
