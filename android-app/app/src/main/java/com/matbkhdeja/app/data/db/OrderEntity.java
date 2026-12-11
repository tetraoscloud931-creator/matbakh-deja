package com.matbkhdeja.app.data.db;

import androidx.annotation.NonNull;
import androidx.room.Entity;
import androidx.room.Ignore;
import androidx.room.PrimaryKey;

@Entity(tableName = "orders")
public class OrderEntity {

    @PrimaryKey
    @NonNull
    public String id;

    public long createdAt;
    public String customerName;
    public String phone;
    public String area;
    public String pickupDate;
    public String pickupTime;
    public String linesJson;
    public double total;
    public int itemCount;
    public String notes;
    /** new | prep | done */
    public String status;

    public OrderEntity() {
        id = "";
        pickupDate = "";
        pickupTime = "";
        linesJson = "[]";
        notes = "";
        status = "new";
    }

    @Ignore
    public OrderEntity(@NonNull String id, long createdAt, String customerName, String phone,
                       String area, String pickupDate, String pickupTime, String linesJson,
                       double total, int itemCount, String notes, String status) {
        this.id = id;
        this.createdAt = createdAt;
        this.customerName = customerName;
        this.phone = phone;
        this.area = area;
        this.pickupDate = pickupDate;
        this.pickupTime = pickupTime;
        this.linesJson = linesJson;
        this.total = total;
        this.itemCount = itemCount;
        this.notes = notes;
        this.status = status;
    }
}
