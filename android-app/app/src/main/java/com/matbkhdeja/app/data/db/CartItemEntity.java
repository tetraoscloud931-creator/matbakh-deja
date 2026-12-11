package com.matbkhdeja.app.data.db;

import androidx.annotation.NonNull;
import androidx.room.Entity;
import androidx.room.Ignore;
import androidx.room.PrimaryKey;

@Entity(tableName = "cart_items")
public class CartItemEntity {

    @PrimaryKey
    @NonNull
    public String itemId;

    public int qty;
    public boolean nuts;

    public CartItemEntity() {
        itemId = "";
    }

    @Ignore
    public CartItemEntity(@NonNull String itemId, int qty, boolean nuts) {
        this.itemId = itemId;
        this.qty = qty;
        this.nuts = nuts;
    }
}
