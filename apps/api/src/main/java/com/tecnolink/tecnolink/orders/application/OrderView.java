package com.tecnolink.tecnolink.orders.application;

import com.tecnolink.tecnolink.orders.domain.model.enums.PaymentMethod;

import java.time.LocalDate;
import java.util.List;

public record OrderView(String id, LocalDate date, PaymentMethod paymentMethod, List<OrderLineView> lines,
                        double total, int pointsEarned) {}
