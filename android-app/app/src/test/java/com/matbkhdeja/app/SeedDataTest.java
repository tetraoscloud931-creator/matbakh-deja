package com.matbkhdeja.app;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertNotNull;
import static org.junit.Assert.assertTrue;

import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.model.Category;
import com.matbkhdeja.app.data.model.Feast;

import org.junit.Test;

import java.util.HashSet;
import java.util.List;
import java.util.Set;

public class SeedDataTest {

    @Test
    public void menuMatchesTheStorefrontCatalogue() {
        List<MenuItemEntity> menu = SeedData.menu();

        assertEquals(55, menu.size());
        Set<String> ids = new HashSet<>();
        Set<String> categoryIds = new HashSet<>();
        for (Category category : SeedData.categories()) categoryIds.add(category.id);
        for (MenuItemEntity item : menu) {
            assertTrue("duplicate id: " + item.id, ids.add(item.id));
            assertTrue("unknown category: " + item.category, categoryIds.contains(item.category));
            assertNotNull(item.ar);
            assertNotNull(item.en);
        }
    }

    @Test
    public void onlyTheTwoDessertsArePricedOnWhatsApp() {
        int quoteOnly = 0;
        for (MenuItemEntity item : SeedData.menu()) {
            if (item.price == null) quoteOnly++;
        }
        assertEquals(2, quoteOnly);
    }

    @Test
    public void everyFeastLinePointsAtARealDish() {
        List<MenuItemEntity> menu = SeedData.menu();
        for (Feast feast : SeedData.feasts()) {
            for (Feast.Line line : feast.items) {
                boolean found = false;
                for (MenuItemEntity item : menu) {
                    if (item.id.equals(line.itemId)) found = true;
                }
                assertTrue(feast.id + " -> " + line.itemId, found);
            }
        }
    }

    @Test
    public void fourPickupSlotsCoverTheDay() {
        assertEquals(4, SeedData.timeSlots().size());
        assertEquals("afternoon", SeedData.slot("missing").id);
        assertEquals(19, SeedData.slot("night").startHour);
    }
}
