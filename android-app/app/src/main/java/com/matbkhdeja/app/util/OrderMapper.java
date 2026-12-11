package com.matbkhdeja.app.util;

import com.matbkhdeja.app.data.db.OrderEntity;
import com.matbkhdeja.app.data.model.Order;
import com.matbkhdeja.app.data.model.OrderLine;

import java.util.List;

public final class OrderMapper {

    private OrderMapper() {
    }

    public static Order toModel(OrderEntity entity) {
        List<OrderLine> lines = OrderJson.linesFromJson(entity.linesJson);
        return new Order(
                entity.id,
                entity.createdAt,
                entity.customerName,
                entity.phone,
                entity.area,
                entity.pickupDate,
                entity.pickupTime,
                lines,
                entity.total,
                entity.notes,
                entity.status
        );
    }
}
