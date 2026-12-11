package com.matbkhdeja.app.util;

import com.matbkhdeja.app.data.model.OrderLine;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public final class OrderJson {

    private OrderJson() {
    }

    public static String linesToJson(List<OrderLine> lines) {
        JSONArray array = new JSONArray();
        for (OrderLine line : lines) {
            JSONObject row = new JSONObject();
            try {
                row.put("id", line.id);
                row.put("name", line.name);
                row.put("qty", line.qty);
                row.put("unitPrice", line.unitPrice);
                row.put("lineTotal", line.lineTotal);
                row.put("priceOnWa", line.priceOnWa);
                row.put("nuts", line.nuts);
                array.put(row);
            } catch (Exception ignored) {
                // A malformed line must not take down the whole saved order.
            }
        }
        return array.toString();
    }

    public static List<OrderLine> linesFromJson(String json) {
        List<OrderLine> lines = new ArrayList<>();
        if (json == null) return lines;
        try {
            JSONArray array = new JSONArray(json);
            for (int index = 0; index < array.length(); index++) {
                JSONObject row = array.getJSONObject(index);
                lines.add(new OrderLine(
                        row.optString("id"),
                        row.optString("name"),
                        row.optInt("qty", 1),
                        row.optDouble("unitPrice", 0),
                        row.optDouble("lineTotal", 0),
                        row.optBoolean("priceOnWa", false),
                        row.optBoolean("nuts", false)
                ));
            }
        } catch (Exception ignored) {
            // Older installs with a broken blob simply show no lines rather than crashing.
        }
        return lines;
    }
}
