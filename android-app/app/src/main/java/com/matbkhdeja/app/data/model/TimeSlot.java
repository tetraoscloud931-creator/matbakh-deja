package com.matbkhdeja.app.data.model;

public final class TimeSlot {

    public final String id;
    public final String ar;
    public final String en;
    public final String rangeAr;
    public final String rangeEn;
    public final int startHour;

    public TimeSlot(String id, String ar, String en, String rangeAr, String rangeEn, int startHour) {
        this.id = id;
        this.ar = ar;
        this.en = en;
        this.rangeAr = rangeAr;
        this.rangeEn = rangeEn;
        this.startHour = startHour;
    }
}
