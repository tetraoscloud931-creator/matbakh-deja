package com.matbkhdeja.app.data.model;

public final class Category {

    public final String id;
    public final String ar;
    public final String en;
    public final String descAr;
    public final String descEn;

    public Category(String id, String ar, String en, String descAr, String descEn) {
        this.id = id;
        this.ar = ar;
        this.en = en;
        this.descAr = descAr;
        this.descEn = descEn;
    }
}
