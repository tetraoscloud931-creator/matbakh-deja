package com.matbkhdeja.app.data.db;

import androidx.lifecycle.LiveData;
import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;

import java.util.List;

@Dao
public interface CartDao {

    @Query("SELECT * FROM cart_items")
    LiveData<List<CartItemEntity>> observeAll();

    @Query("SELECT * FROM cart_items")
    List<CartItemEntity> getAllSync();

    @Query("SELECT * FROM cart_items WHERE itemId = :itemId LIMIT 1")
    CartItemEntity getSync(String itemId);

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void upsert(CartItemEntity item);

    @Query("UPDATE cart_items SET qty = :qty WHERE itemId = :itemId")
    void setQty(String itemId, int qty);

    @Query("UPDATE cart_items SET nuts = :nuts WHERE itemId = :itemId")
    void setNuts(String itemId, boolean nuts);

    @Query("DELETE FROM cart_items WHERE itemId = :itemId")
    void delete(String itemId);

    @Query("DELETE FROM cart_items")
    void clear();
}
