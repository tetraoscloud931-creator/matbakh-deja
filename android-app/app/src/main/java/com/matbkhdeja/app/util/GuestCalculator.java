package com.matbkhdeja.app.util;

import java.util.Arrays;
import java.util.List;

/**
 * Port of the storefront gathering calculator: guests in, per-dish quantities out.
 * The per-person divisors come from the menu's own serving sizes.
 */
public final class GuestCalculator {

    public enum Occasion {
        FAMILY,
        FRIENDS,
        PREP
    }

    public static final class Entry {
        public final String itemId;
        public final int perGuests;

        Entry(String itemId, int perGuests) {
            this.itemId = itemId;
            this.perGuests = perGuests;
        }
    }

    private GuestCalculator() {
    }

    public static List<Entry> recipe(Occasion occasion) {
        switch (occasion) {
            case FRIENDS:
                return Arrays.asList(
                        new Entry("g8", 7),
                        new Entry("c7", 8),
                        new Entry("g11", 6),
                        new Entry("g9", 4)
                );
            case PREP:
                return Arrays.asList(
                        new Entry("f13", 8),
                        new Entry("f7", 8),
                        new Entry("s2", 10)
                );
            case FAMILY:
            default:
                return Arrays.asList(
                        new Entry("g5", 4),
                        new Entry("c2", 5),
                        new Entry("g11", 6)
                );
        }
    }

    public static int quantityFor(int guests, int perGuests) {
        if (perGuests <= 0) return 1;
        return Math.max(1, (int) Math.ceil(Math.max(1, guests) / (double) perGuests));
    }
}
