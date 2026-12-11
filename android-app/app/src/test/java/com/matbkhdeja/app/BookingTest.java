package com.matbkhdeja.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertTrue;

import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.util.Booking;

import org.junit.Test;

public class BookingTest {

    private static final long NOW = 1_800_000_000_000L;

    @Test
    public void earliestPickupIsExactlyFortyEightHoursAway() {
        assertEquals(NOW + 48L * 60L * 60L * 1000L, Booking.minPickupMillis(NOW));
    }

    @Test
    public void rejectsYesterdayAndAcceptsTheWindow() {
        String min = Booking.minPickupIso(NOW);

        assertFalse(Booking.isPickupDateValid("2020-01-01", NOW));
        assertTrue(Booking.isPickupDateValid(min, NOW));
        assertFalse(Booking.isPickupDateValid(null, NOW));
        assertFalse(Booking.isPickupDateValid("not-a-date", NOW));
    }

    @Test
    public void pickupTimeUsesTheChosenSlot() {
        long morning = Booking.pickupAtMillis("2030-05-10", "morning");
        long night = Booking.pickupAtMillis("2030-05-10", "night");

        assertEquals(SeedData.BOOKING_WINDOW_HOURS, 48);
        assertTrue(night > morning);
    }
}
