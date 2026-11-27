package com.tecnolink.tecnolink.quotes.application.ports;

import com.tecnolink.tecnolink.quotes.domain.valueobjects.ProductSpecification;

import java.util.List;

public interface QuoteReferences {
    void requireClient(String clientId);
    void requireProduct(String productId);
    void requireAvailableProduct(String productId);
    void requireAvailableListing(String listingId);
    List<ProductSpecification> specificationsOf(List<String> productIds);
}
