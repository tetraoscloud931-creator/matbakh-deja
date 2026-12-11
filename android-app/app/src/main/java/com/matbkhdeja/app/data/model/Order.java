package com.matbkhdeja.app.data.model;

import java.util.List;

public final class Order {

    public final String id;
    public final long createdAt;
    public final String customerName;
    public final String phone;
    public final String area;
    public final String pickupDate;
    public final String pickupTime;
    public final List<OrderLine> items;
    public final double total;
    public final String notes;
    public final String status;

    public Order(String id, long createdAt, String customerName, String phone, String area,
                 String pickupDate, String pickupTime, List<OrderLine> items, double total,
                 String notes, String status) {
        this.id = id;
        this.createdAt = createdAt;
        this.customerName = customerName;
        this.phone = phone;
        this.area = area;
        this.pickupDate = pickupDate;
        this.pickupTime = pickupTime;
        this.items = items;
        this.total = total;
        this.notes = notes;
        this.status = status;
    }
}
