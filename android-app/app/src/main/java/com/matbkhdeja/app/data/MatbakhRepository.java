package com.matbkhdeja.app.data;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;

import androidx.lifecycle.LiveData;

import com.matbkhdeja.app.data.db.AppDatabase;
import com.matbkhdeja.app.data.db.CartItemEntity;
import com.matbkhdeja.app.data.db.MenuItemEntity;
import com.matbkhdeja.app.data.db.OrderEntity;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MatbakhRepository {

    private static volatile MatbakhRepository instance;

    private final AppDatabase database;
    private final ExecutorService io = Executors.newSingleThreadExecutor();
    private final Handler main = new Handler(Looper.getMainLooper());

    private MatbakhRepository(Context context) {
        database = AppDatabase.get(context.getApplicationContext());
    }

    public static MatbakhRepository get(Context context) {
        if (instance == null) {
            synchronized (MatbakhRepository.class) {
                if (instance == null) instance = new MatbakhRepository(context);
            }
        }
        return instance;
    }

    public void seedMenuIfEmpty() {
        io.execute(() -> {
            if (database.menuDao().count() == 0) {
                database.menuDao().insertAll(SeedData.menu());
            }
        });
    }

    public LiveData<List<MenuItemEntity>> menu() {
        return database.menuDao().observeAll();
    }

    public LiveData<List<CartItemEntity>> cart() {
        return database.cartDao().observeAll();
    }

    public LiveData<List<OrderEntity>> orders() {
        return database.orderDao().observeAll();
    }

    public void addToCart(String itemId) {
        io.execute(() -> {
            CartItemEntity existing = database.cartDao().getSync(itemId);
            int qty = existing == null ? 1 : Math.min(99, existing.qty + 1);
            database.cartDao().upsert(new CartItemEntity(itemId, qty, existing != null && existing.nuts));
        });
    }

    public void setQty(String itemId, int qty) {
        io.execute(() -> {
            if (qty <= 0) {
                database.cartDao().delete(itemId);
            } else {
                CartItemEntity existing = database.cartDao().getSync(itemId);
                if (existing == null) {
                    database.cartDao().upsert(new CartItemEntity(itemId, Math.min(99, qty), false));
                } else {
                    database.cartDao().setQty(itemId, Math.min(99, qty));
                }
            }
        });
    }

    public void toggleNuts(String itemId) {
        io.execute(() -> {
            CartItemEntity existing = database.cartDao().getSync(itemId);
            if (existing != null) database.cartDao().setNuts(itemId, !existing.nuts);
        });
    }

    public void addBundle(Map<String, Integer> quantities) {
        io.execute(() -> {
            for (Map.Entry<String, Integer> entry : quantities.entrySet()) {
                if (entry.getValue() == null || entry.getValue() <= 0) continue;
                CartItemEntity existing = database.cartDao().getSync(entry.getKey());
                int qty = existing == null ? entry.getValue() : Math.min(99, existing.qty + entry.getValue());
                database.cartDao().upsert(new CartItemEntity(
                        entry.getKey(),
                        qty,
                        existing != null && existing.nuts
                ));
            }
        });
    }

    public void clearCart() {
        io.execute(() -> database.cartDao().clear());
    }

    public void saveOrder(OrderEntity order, Runnable onSaved) {
        io.execute(() -> {
            database.orderDao().insert(order);
            database.cartDao().clear();
            main.post(onSaved);
        });
    }

    public void updateStatus(String orderId, String status) {
        io.execute(() -> database.orderDao().setStatus(orderId, status));
    }

    public void deleteOrder(String orderId) {
        io.execute(() -> database.orderDao().delete(orderId));
    }

    public void setAvailable(String itemId, boolean available) {
        io.execute(() -> database.menuDao().setAvailable(itemId, available));
    }
}
