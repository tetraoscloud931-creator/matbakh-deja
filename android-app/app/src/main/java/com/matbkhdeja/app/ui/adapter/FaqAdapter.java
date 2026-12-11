package com.matbkhdeja.app.ui.adapter;

import android.view.LayoutInflater;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.matbkhdeja.app.data.model.FaqItem;
import com.matbkhdeja.app.databinding.ItemFaqBinding;
import com.matbkhdeja.app.util.Lang;

import java.util.Collections;
import java.util.List;

public class FaqAdapter extends RecyclerView.Adapter<FaqAdapter.FaqViewHolder> {

    private List<FaqItem> items = Collections.emptyList();
    private int expanded = -1;

    public void submit(List<FaqItem> next) {
        items = next == null ? Collections.emptyList() : next;
        expanded = -1;
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public FaqViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        ItemFaqBinding binding = ItemFaqBinding.inflate(
                LayoutInflater.from(parent.getContext()), parent, false);
        return new FaqViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull FaqViewHolder holder, int position) {
        FaqItem item = items.get(position);
        ItemFaqBinding row = holder.binding;
        boolean arabic = Lang.isArabic(row.getRoot().getContext());
        boolean open = expanded == position;

        row.faqQuestion.setText(arabic ? item.questionAr : item.questionEn);
        row.faqAnswer.setText(arabic ? item.answerAr : item.answerEn);

        row.faqAnswer.setVisibility(open ? android.view.View.VISIBLE : android.view.View.GONE);
        row.faqChevron.setRotation(open ? 270f : 90f);
        row.faqAnswer.setAlpha(open ? 1f : 0f);

        row.faqHeader.setOnClickListener(view -> {
            int previous = expanded;
            expanded = open ? -1 : position;
            if (previous != -1) notifyItemChanged(previous);
            if (expanded != -1) notifyItemChanged(position);
        });
    }

    @Override
    public int getItemCount() {
        return items.size();
    }

    static class FaqViewHolder extends RecyclerView.ViewHolder {
        final ItemFaqBinding binding;

        FaqViewHolder(ItemFaqBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }
    }
}
