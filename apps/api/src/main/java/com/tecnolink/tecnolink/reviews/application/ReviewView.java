package com.tecnolink.tecnolink.reviews.application;

import java.time.LocalDate;

public record ReviewView(Long id, String targetId, String clientId, String author, int rating, String comment,
                         LocalDate date) {}
