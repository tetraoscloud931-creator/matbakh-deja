package com.matbkhdeja.app.data.model;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

public final class Feast {

    public final String id;
    public final String titleAr;
    public final String titleEn;
    public final String servesAr;
    public final String servesEn;
    public final List<Line> items;

    public Feast(String id, String titleAr, String titleEn, String servesAr, String servesEn, List<Line> items) {
        this.id = id;
        this.titleAr = titleAr;
        this.titleEn = titleEn;
        this.servesAr = servesAr;
        this.servesEn = servesEn;
        this.items = Collections.unmodifiableList(new ArrayList<>(items));
    }

    public static final class Line {
        public final String itemId;
        public final int qty;
        public final String labelAr;
        public final String labelEn;
        public final String noteAr;
        public final String noteEn;

        public Line(String itemId, int qty, String labelAr, String labelEn, String noteAr, String noteEn) {
            this.itemId = itemId;
            this.qty = qty;
            this.labelAr = labelAr;
            this.labelEn = labelEn;
            this.noteAr = noteAr;
            this.noteEn = noteEn;
        }
    }
}
