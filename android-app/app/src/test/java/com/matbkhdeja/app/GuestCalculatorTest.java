package com.matbkhdeja.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertTrue;

import com.matbkhdeja.app.util.GuestCalculator;

import org.junit.Test;

import java.util.List;

public class GuestCalculatorTest {

    @Test
    public void familyRecipeScalesWithGuests() {
        List<GuestCalculator.Entry> recipe = GuestCalculator.recipe(GuestCalculator.Occasion.FAMILY);

        assertEquals("g5", recipe.get(0).itemId);
        assertEquals(1, GuestCalculator.quantityFor(2, 4));
        assertEquals(2, GuestCalculator.quantityFor(6, 4));
        assertEquals(3, GuestCalculator.quantityFor(9, 4));
    }

    @Test
    public void friendsAndPrepOccasionsKeepTheirOwnDishes() {
        assertEquals("g8", GuestCalculator.recipe(GuestCalculator.Occasion.FRIENDS).get(0).itemId);
        assertEquals("f13", GuestCalculator.recipe(GuestCalculator.Occasion.PREP).get(0).itemId);
    }

    @Test
    public void quantityIsNeverZero() {
        assertEquals(1, GuestCalculator.quantityFor(0, 10));
        assertEquals(1, GuestCalculator.quantityFor(5, 0));
        assertTrue(GuestCalculator.quantityFor(30, 7) >= 4);
    }
}
