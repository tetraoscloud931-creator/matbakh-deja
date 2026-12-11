package com.matbkhdeja.app.data.model;

public final class OrderLine {

    public final String id;
    public final String name;
    public final int qty;
    public final double unitPrice;
    public final double lineTotal;
    public final boolean priceOnWa;
    public final boolean nuts;

    public OrderLine(String id, String name, int qty, double unitPrice, double lineTotal,
                     boolean priceOnWa, boolean nuts) {
        this.id = id;
        this.name = name;
        this.qty = qty;
        this.unitPrice = unitPrice;
        this.lineTotal = lineTotal;
        this.priceOnWa = priceOnWa;
        this.nuts = nuts;
    }
}
