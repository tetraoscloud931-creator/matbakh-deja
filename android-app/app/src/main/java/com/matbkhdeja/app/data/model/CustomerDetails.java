package com.matbkhdeja.app.data.model;

public final class CustomerDetails {

    public String name = "";
    public String phone = "";
    public String area = "";
    public String date = "";
    public String time = "";
    public String notes = "";

    public boolean hasRequiredFields() {
        return !name.trim().isEmpty() && !area.trim().isEmpty();
    }
}
