package com.matbkhdeja.app.data.model;

import java.util.Locale;

public final class PrepStage {

    public enum Kind {
        SHOP,
        MARINATE,
        COOK,
        PACK,
        PICKUP
    }

    public final Kind kind;
    public final long startMillis;
    public final long endMillis;

    public PrepStage(Kind kind, long startMillis, long endMillis) {
        this.kind = kind;
        this.startMillis = startMillis;
        this.endMillis = endMillis;
    }

    public boolean contains(long now) {
        return now >= startMillis && now < endMillis;
    }

    public boolean isFinished(long now) {
        return now >= endMillis;
    }

    public boolean isUpcoming(long now) {
        return now < startMillis;
    }

    public String key() {
        return kind.name().toLowerCase(Locale.US);
    }
}
