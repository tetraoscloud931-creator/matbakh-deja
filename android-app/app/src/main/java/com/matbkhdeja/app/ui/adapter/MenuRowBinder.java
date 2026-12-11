package com.matbkhdeja.app.ui.adapter;

import android.view.View;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.databinding.ItemMenuBinding;
import com.matbkhdeja.app.util.Lang;

/** Shared binding for a menu card, reused by the category sections. */
public final class MenuRowBinder {

    public interface Listener {
        void onAdd(MenuItemEntity item);
    }

    private MenuRowBinder() {
    }

    public static void bind(ItemMenuBinding row, MenuItemEntity item, int quantity,
                            Listener listener) {
        boolean arabic = Lang.isArabic(row.getRoot().getContext());

        row.itemName.setText(arabic ? item.ar : item.en);
        row.itemUnit.setText(arabic ? item.unitAr : item.unitEn);
        row.itemPrice.setText(item.price == null
                ? row.getRoot().getContext().getString(R.string.price_on_wa)
                : Lang.money(row.getRoot().getContext(), item.price));
        row.itemPriceWa.setVisibility(View.GONE);

        boolean showBest = item.bestSeller && item.available;
        row.itemBadge.setVisibility(showBest ? View.VISIBLE : View.GONE);
        row.itemBadge.setText(R.string.best_seller);
        row.itemBadge.setTextColor(row.getRoot().getContext().getColor(R.color.gold_accent));
        row.itemBadge.setBackgroundResource(R.drawable.bg_pill_gold_soft);

        if (quantity > 0) {
            row.itemInCart.setText(row.getRoot().getContext()
                    .getString(R.string.in_cart_qty, quantity));
            boolean wasVisible = row.itemInCart.getVisibility() == View.VISIBLE;
            boolean settling = wasVisible && row.itemInCart.getAlpha() < 0.99f;
            row.itemInCart.animate().cancel(); // pending fade-out end action may hide it…
            row.itemInCart.setVisibility(View.VISIBLE); // …so restore after cancel
            if (!wasVisible) {
                row.itemInCart.setAlpha(0f);
                row.itemInCart.setTranslationY(-dp(row.itemInCart, 6));
                row.itemInCart.animate()
                        .setStartDelay(0L)
                        .alpha(1f)
                        .translationY(0f)
                        .setDuration(220L)
                        .start();
            } else if (settling) {
                row.itemInCart.animate()
                        .setStartDelay(0L)
                        .alpha(1f)
                        .translationY(0f)
                        .setDuration(140L)
                        .start();
            } else {
                row.itemInCart.setAlpha(1f);
                row.itemInCart.setTranslationY(0f);
            }
        } else if (row.itemInCart.getVisibility() == View.VISIBLE) {
            row.itemInCart.animate().cancel();
            row.itemInCart.animate()
                    .setStartDelay(0L)
                    .alpha(0f)
                    .translationY(-dp(row.itemInCart, 4))
                    .setDuration(140L)
                    .withEndAction(() -> row.itemInCart.setVisibility(View.GONE))
                    .start();
        }

        if (item.available) {
            row.itemAdd.setVisibility(View.VISIBLE);
            row.itemAdd.setAlpha(1f);
            row.itemPrice.setAlpha(1f);
            row.itemAdd.setOnClickListener(view -> {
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
                listener.onAdd(item);
            });
        } else {
            row.itemAdd.setVisibility(View.GONE);
            row.itemPrice.setAlpha(0.45f);
            row.itemBadge.setText(R.string.sold_out);
            row.itemBadge.setVisibility(View.VISIBLE);
            row.itemBadge.setTextColor(row.getRoot().getContext().getColor(R.color.danger));
            row.itemBadge.setBackgroundResource(R.drawable.bg_pill_red);
        }
    }

    private static int dp(View view, int value) {
        return Math.round(value * view.getResources().getDisplayMetrics().density);
    }
}
