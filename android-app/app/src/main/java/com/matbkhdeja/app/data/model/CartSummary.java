package com.matbkhdeja.app.data.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class CartSummary {

    public final List<OrderLine> lines;
    public final int count;
    public final double total;
    public final boolean hasQuoteItems;

    private CartSummary(List<OrderLine> lines, int count, double total, boolean hasQuoteItems) {
        this.lines = Collections.unmodifiableList(new ArrayList<>(lines));
        this.count = count;
        this.total = total;
        this.hasQuoteItems = hasQuoteItems;
    }

    public static CartSummary empty() {
        return new CartSummary(Collections.emptyList(), 0, 0, false);
    }

    public static CartSummary of(List<OrderLine> lines) {
        int count = 0;
        double total = 0;
        boolean quote = false;
        for (OrderLine line : lines) {
            count += line.qty;
            total += line.lineTotal;
            quote |= line.priceOnWa;
        }
        return new CartSummary(lines, count, total, quote);
    }
}
