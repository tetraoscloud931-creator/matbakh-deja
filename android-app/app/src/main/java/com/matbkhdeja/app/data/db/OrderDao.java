package com.matbkhdeja.app.data.db;

import androidx.lifecycle.LiveData;
import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;

import java.util.List;

@Dao
public interface OrderDao {

    @Query("SELECT * FROM orders ORDER BY createdAt DESC")
    LiveData<List<OrderEntity>> observeAll();

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insert(OrderEntity order);

    @Query("UPDATE orders SET status = :status WHERE id = :orderId")
    void setStatus(String orderId, String status);

    @Query("DELETE FROM orders WHERE id = :orderId")
    void delete(String orderId);
}
