package com.matbkhdeja.app.ui.viewmodel;

import android.app.Application;

import androidx.annotation.NonNull;
import androidx.lifecycle.AndroidViewModel;
import androidx.lifecycle.LiveData;
import androidx.lifecycle.MediatorLiveData;
import androidx.lifecycle.MutableLiveData;

import com.matbkhdeja.app.data.MatbakhRepository;
import com.matbkhdeja.app.data.SeedData;
import com.matbkhdeja.app.data.db.CartItemEntity;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.db.OrderEntity;
import com.matbkhdeja.app.data.model.CartSummary;
import com.matbkhdeja.app.data.model.CustomerDetails;
import com.matbkhdeja.app.data.model.OrderLine;
import com.matbkhdeja.app.util.Booking;
import com.matbkhdeja.app.util.Lang;
import com.matbkhdeja.app.util.OrderJson;

import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

public class AppViewModel extends AndroidViewModel {

    private final MatbakhRepository repository;
    private final LiveData<List<MenuItemEntity>> menu;
    private final LiveData<List<CartItemEntity>> cartRows;
    private final LiveData<List<OrderEntity>> orders;
    private final MediatorLiveData<CartSummary> summary = new MediatorLiveData<>();
    private final MutableLiveData<Boolean> saveResult = new MutableLiveData<>();

    private List<MenuItemEntity> latestMenu = Collections.emptyList();
    private List<CartItemEntity> latestCart = Collections.emptyList();

    public AppViewModel(@NonNull Application application) {
        super(application);
        repository = MatbakhRepository.get(application);
        menu = repository.menu();
        cartRows = repository.cart();
        orders = repository.orders();

        summary.setValue(CartSummary.empty());
        summary.addSource(menu, items -> {
            latestMenu = items == null ? Collections.emptyList() : items;
            recomputeSummary();
        });
        summary.addSource(cartRows, rows -> {
            latestCart = rows == null ? Collections.emptyList() : rows;
            recomputeSummary();
        });
    }

    private void recomputeSummary() {
        if (latestMenu.isEmpty() || latestCart.isEmpty()) {
            if (!latestCart.isEmpty() && latestMenu.isEmpty()) return;
            summary.setValue(CartSummary.empty());
            return;
        }
        Map<String, CartItemEntity> byId = new HashMap<>();
        for (CartItemEntity row : latestCart) byId.put(row.itemId, row);

        List<OrderLine> lines = new ArrayList<>();
        boolean arabic = Lang.isArabic(getApplication());
        for (MenuItemEntity item : latestMenu) {
            CartItemEntity row = byId.get(item.id);
            if (row == null || row.qty <= 0 || !item.available) continue;
            boolean priceOnWa = item.price == null;
            double unitPrice = item.price == null ? 0 : item.price;
            double lineTotal = unitPrice * row.qty;
            lines.add(new OrderLine(
                    item.id,
                    arabic ? item.ar : item.en,
                    row.qty,
                    unitPrice,
                    lineTotal,
                    priceOnWa,
                    row.nuts
            ));
        }
        summary.setValue(CartSummary.of(lines));
    }

    public LiveData<List<MenuItemEntity>> menu() {
        return menu;
    }

    public LiveData<List<CartItemEntity>> cartRows() {
        return cartRows;
    }

    public LiveData<List<OrderEntity>> orders() {
        return orders;
    }

    public LiveData<CartSummary> summary() {
        return summary;
    }

    public LiveData<Boolean> saveResult() {
        return saveResult;
    }

    public void addToCart(String itemId) {
        repository.addToCart(itemId);
    }

    public void setQty(String itemId, int qty) {
        repository.setQty(itemId, qty);
    }

    public void toggleNuts(String itemId) {
        repository.toggleNuts(itemId);
    }

    public void clearCart() {
        repository.clearCart();
    }

    public void addBundle(List<OrderLine> lines) {
        Map<String, Integer> quantities = new HashMap<>();
        for (OrderLine line : lines) {
            Integer previous = quantities.get(line.id);
            quantities.put(line.id, (previous == null ? 0 : previous) + line.qty);
        }
        repository.addBundle(quantities);
    }

    public void saveOrder(CustomerDetails details, CartSummary cartSummary) {
        saveResult.setValue(null);
        String cleanName = details.name.trim();
        if (cleanName.isEmpty()) {
            saveResult.setValue(false);
            return;
        }
        List<OrderLine> lines = new ArrayList<>(cartSummary.lines);
        if (lines.isEmpty() && !details.notes.trim().isEmpty()) {
            lines.add(new OrderLine(
                    "custom-note",
                    details.notes.trim(),
                    1,
                    0,
                    0,
                    true,
                    false
            ));
        }
        if (lines.isEmpty()) {
            saveResult.setValue(false);
            return;
        }

        String pickupDate = details.date.trim().isEmpty()
                ? Booking.minPickupIso(System.currentTimeMillis())
                : details.date.trim();
        long now = System.currentTimeMillis();
        String orderId = "ORD-" + Long.toString(now, 36).toUpperCase(Locale.US);
        double total = 0;
        int count = 0;
        for (OrderLine line : lines) {
            total += line.lineTotal;
            count += line.qty;
        }

        OrderEntity order = new OrderEntity(
                orderId,
                now,
                cleanName,
                details.phone.trim(),
                details.area.trim().isEmpty() ? "القاهرة" : details.area.trim(),
                pickupDate,
                details.time == null ? "" : details.time,
                OrderJson.linesToJson(lines),
                total,
                count,
                details.notes.trim(),
                SeedData.STATUS_NEW
        );

        repository.saveOrder(order, () -> saveResult.setValue(true));
    }

    public void updateStatus(String orderId, String status) {
        repository.updateStatus(orderId, status);
    }

    public void deleteOrder(String orderId) {
        repository.deleteOrder(orderId);
    }
}
