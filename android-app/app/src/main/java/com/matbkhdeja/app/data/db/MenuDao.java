package com.matbkhdeja.app.data.db;

import androidx.lifecycle.LiveData;
import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;

import java.util.List;

@Dao
public interface MenuDao {

    @Query("SELECT * FROM menu_items ORDER BY sortOrder ASC")
    LiveData<List<MenuItemEntity>> observeAll();

    @Query("SELECT * FROM menu_items ORDER BY sortOrder ASC")
    List<MenuItemEntity> getAllSync();

    @Query("SELECT COUNT(*) FROM menu_items")
    int count();

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertAll(List<MenuItemEntity> items);

    @Query("UPDATE menu_items SET available = :available WHERE id = :itemId")
    void setAvailable(String itemId, boolean available);
}
