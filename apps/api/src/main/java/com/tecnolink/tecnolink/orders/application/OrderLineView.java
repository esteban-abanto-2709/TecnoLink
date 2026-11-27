package com.tecnolink.tecnolink.orders.application;

public record OrderLineView(String itemId, String name, int quantity, double price) {}
