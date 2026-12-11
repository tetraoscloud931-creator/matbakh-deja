package com.matbkhdeja.app.ui.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.RecyclerView;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.db.CartItemEntity;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.databinding.ItemCartBinding;
import com.matbkhdeja.app.util.Lang;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class CartAdapter extends RecyclerView.Adapter<CartAdapter.CartViewHolder> {

    public interface Listener {
        void onPlus(CartItemEntity row);

        void onMinus(CartItemEntity row);

        void onDelete(CartItemEntity row);

        void onNuts(CartItemEntity row, boolean checked);
    }

    private List<CartItemEntity> rows = Collections.emptyList();
    private Map<String, MenuItemEntity> menu = new HashMap<>();
    private final Listener listener;

    public CartAdapter(Listener listener) {
        this.listener = listener;
    }

    public void submit(List<CartItemEntity> next, Map<String, MenuItemEntity> menuMap) {
        List<CartItemEntity> incoming = next == null
                ? Collections.emptyList()
                : new ArrayList<>(next);
        Map<String, MenuItemEntity> nextMenu = menuMap == null
                ? new HashMap<>()
                : new HashMap<>(menuMap);
        boolean menuChanged = !menu.keySet().equals(nextMenu.keySet());

        DiffUtil.DiffResult diff = DiffUtil.calculateDiff(new DiffUtil.Callback() {
            @Override
            public int getOldListSize() {
                return rows.size();
            }

            @Override
            public int getNewListSize() {
                return incoming.size();
            }

            @Override
            public boolean areItemsTheSame(int oldPosition, int newPosition) {
                return rows.get(oldPosition).itemId.equals(incoming.get(newPosition).itemId);
            }

            @Override
            public boolean areContentsTheSame(int oldPosition, int newPosition) {
                CartItemEntity previous = rows.get(oldPosition);
                CartItemEntity fresh = incoming.get(newPosition);
                return previous.qty == fresh.qty && previous.nuts == fresh.nuts;
            }
        });

        rows = incoming;
        menu = nextMenu;

        diff.dispatchUpdatesTo(this);
        if (menuChanged && !rows.isEmpty()) {
            // Names arrive after the first cart emission; rebind quietly once.
            notifyItemRangeChanged(0, rows.size());
        }
    }

    @NonNull
    @Override
    public CartViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemCartBinding binding = ItemCartBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new CartViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull CartViewHolder holder, int position) {
        CartItemEntity row = rows.get(position);
        ItemCartBinding view = holder.binding;
        MenuItemEntity item = menu.get(row.itemId);
        boolean arabic = Lang.isArabic(view.getRoot().getContext());

        String name = item == null ? row.itemId : (arabic ? item.ar : item.en);
        String unit = item == null ? "" : (arabic ? item.unitAr : item.unitEn);
        view.cartName.setText(name);
        view.cartQty.setText(String.valueOf(row.qty));

        if (item == null || item.price == null) {
            view.cartUnitLine.setText(view.getRoot().getContext().getString(
                    R.string.line_join, unit,
                    view.getRoot().getContext().getString(R.string.price_on_wa)));
            view.cartLineTotal.setText(R.string.price_on_wa);
            view.cartLineTotal.setTextColor(view.getRoot().getContext().getColor(R.color.on_surface_muted));
        } else {
            view.cartUnitLine.setText(view.getRoot().getContext().getString(
                    R.string.line_join, unit,
                    Lang.money(view.getRoot().getContext(), item.price)));
            view.cartLineTotal.setText(Lang.money(view.getRoot().getContext(), item.price * row.qty));
            view.cartLineTotal.setTextColor(view.getRoot().getContext().getColor(R.color.gold_accent));
        }

        boolean showNuts = item != null && item.hasNutsOption;
        view.cartNuts.setVisibility(showNuts ? View.VISIBLE : View.GONE);
        if (showNuts) {
            view.cartNuts.setOnCheckedChangeListener(null);
            view.cartNuts.setChecked(row.nuts);
            view.cartNuts.setOnCheckedChangeListener((button, checked) -> listener.onNuts(row, checked));
        }

        view.cartPlus.setOnClickListener(v -> {
            bump(v);
            listener.onPlus(row);
        });
        view.cartMinus.setOnClickListener(v -> {
            bump(v);
            listener.onMinus(row);
        });
        view.cartDelete.setOnClickListener(v -> {
            bump(v);
            listener.onDelete(row);
        });
    }

    @Override
    public int getItemCount() {
        return rows.size();
    }

    private static void bump(View view) {
        view.animate().cancel();
        view.setScaleX(1f);
        view.setScaleY(1f);
        view.animate()
                .scaleX(0.82f)
                .scaleY(0.82f)
                .setDuration(90L)
                .withEndAction(() -> view.animate()
                        .scaleX(1f)
                        .scaleY(1f)
                        .setDuration(170L)
                        .start())
                .start();
    }

    static class CartViewHolder extends RecyclerView.ViewHolder {
        final ItemCartBinding binding;

        CartViewHolder(ItemCartBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
