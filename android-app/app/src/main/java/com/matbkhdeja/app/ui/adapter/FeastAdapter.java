package com.matbkhdeja.app.ui.adapter;

import android.view.LayoutInflater;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.matbkhdeja.app.R;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.model.Feast;
import com.matbkhdeja.app.data.model.OrderLine;
import com.matbkhdeja.app.databinding.ItemFeastBinding;
import com.matbkhdeja.app.util.Lang;
import com.matbkhdeja.app.util.Ui;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class FeastAdapter extends RecyclerView.Adapter<FeastAdapter.FeastViewHolder> {

    public interface Listener {
        void onAdd(Feast feast);
    }

    private List<Feast> feasts = Collections.emptyList();
    private Map<String, MenuItemEntity> menu = new HashMap<>();
    private final Listener listener;

    public FeastAdapter(Listener listener) {
        this.listener = listener;
    }

    public void submit(List<Feast> next) {
        feasts = next == null ? Collections.emptyList() : next;
        notifyDataSetChanged();
    }

    public void setMenu(Map<String, MenuItemEntity> next) {
        menu = next == null ? new HashMap<>() : new HashMap<>(next);
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public FeastViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemFeastBinding binding = ItemFeastBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new FeastViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull FeastViewHolder holder, int position) {
        Feast feast = feasts.get(position);
        ItemFeastBinding row = holder.binding;
        boolean arabic = Lang.isArabic(row.getRoot().getContext());

        row.feastTitle.setText(arabic ? feast.titleAr : feast.titleEn);
        row.feastServes.setText(arabic ? feast.servesAr : feast.servesEn);

        row.feastLines.removeAllViews();
        boolean fullyPriced = true;
        double total = 0;
        for (Feast.Line line : feast.items) {
            String label = arabic ? line.labelAr : line.labelEn;
            String note = arabic ? line.noteAr : line.noteEn;
            StringBuilder text = new StringBuilder("• ").append(label);
            if (note != null && !note.isEmpty()) text.append(' ').append(note);

            TextView lineView = new TextView(row.getRoot().getContext());
            lineView.setText(text.toString());
            lineView.setTextColor(row.getRoot().getContext().getColor(R.color.on_surface_soft));
            lineView.setTextSize(11f);
            lineView.setPadding(0, Ui.dp(row.getRoot().getContext(), 2),
                    0, Ui.dp(row.getRoot().getContext(), 2));
            row.feastLines.addView(lineView);

            MenuItemEntity item = menu.get(line.itemId);
            if (item == null || item.price == null) {
                fullyPriced = false;
            } else {
                total += item.price * line.qty;
            }
        }

        row.feastTotal.setText(fullyPriced
                ? Lang.money(row.getRoot().getContext(), total)
                : row.getRoot().getContext().getString(R.string.price_on_wa));
        row.feastAdd.setOnClickListener(view -> listener.onAdd(feast));
    }

    @Override
    public int getItemCount() {
        return feasts.size();
    }

    public static List<OrderLine> toLines(Feast feast, Map<String, MenuItemEntity> menu, boolean arabic) {
        List<OrderLine> lines = new ArrayList<>();
        for (Feast.Line line : feast.items) {
            MenuItemEntity item = menu.get(line.itemId);
            double unit = item == null || item.price == null ? 0 : item.price;
            lines.add(new OrderLine(
                    line.itemId,
                    item == null
                            ? (arabic ? line.labelAr : line.labelEn)
                            : (arabic ? item.ar : item.en),
                    line.qty,
                    unit,
                    unit * line.qty,
                    item == null || item.price == null,
                    false
            ));
        }
        return lines;
    }

    static class FeastViewHolder extends RecyclerView.ViewHolder {
        final ItemFeastBinding binding;

        FeastViewHolder(ItemFeastBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
