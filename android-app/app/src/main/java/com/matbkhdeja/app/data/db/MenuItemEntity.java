package com.matbkhdeja.app.data.db;

import androidx.annotation.NonNull;
import androidx.room.Entity;
import androidx.room.Ignore;
import androidx.room.PrimaryKey;

@Entity(tableName = "menu_items")
public class MenuItemEntity {

    @PrimaryKey
    @NonNull
    public String id;

    @NonNull
    public String category;
    @NonNull
    public String ar;
    @NonNull
    public String en;
    @NonNull
    public String unitAr;
    @NonNull
    public String unitEn;
    @NonNull
    public String artType;

    /** Null means the price is confirmed on WhatsApp. */
    public Double price;

    public boolean available;
    public boolean bestSeller;
    public boolean hasNutsOption;
    public boolean custom;
    public int sortOrder;

    public MenuItemEntity() {
        id = "";
        category = "";
        ar = "";
        en = "";
        unitAr = "";
        unitEn = "";
        artType = "mandi";
    }

    @Ignore
    public MenuItemEntity(@NonNull String id, @NonNull String category, @NonNull String ar,
                          @NonNull String en, Double price, @NonNull String unitAr,
                          @NonNull String unitEn, int sortOrder) {
        this.id = id;
        this.category = category;
        this.ar = ar;
        this.en = en;
        this.price = price;
        this.unitAr = unitAr;
        this.unitEn = unitEn;
        this.artType = "mandi";
        this.available = true;
        this.bestSeller = false;
        this.hasNutsOption = false;
        this.custom = false;
        this.sortOrder = sortOrder;
    }
}
