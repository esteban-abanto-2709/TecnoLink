package com.tecnolink.tecnolink.quotes.infrastructure.acl;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Listing;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Product;
import com.tecnolink.tecnolink.catalog.domain.model.enums.ListingStatus;
import com.tecnolink.tecnolink.catalog.domain.model.valueobjects.Specification;
import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.quotes.application.ports.QuoteReferences;
import com.tecnolink.tecnolink.quotes.domain.valueobjects.ProductSpecification;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Optional;
import java.util.function.Supplier;

@Component
public class QuoteReferencesAdapter implements QuoteReferences {
    private final AuthService auth;
    private final CatalogService catalog;
    private final SupplierService suppliers;

    public QuoteReferencesAdapter(AuthService auth, CatalogService catalog, SupplierService suppliers) {
        this.auth = auth;
        this.catalog = catalog;
        this.suppliers = suppliers;
    }

    @Override
    public void requireClient(String clientId) {
        if (!auth.isClient(clientId))
            throw new BusinessRuleException("Client not found: " + clientId);
    }

    @Override
    public void requireProduct(String productId) {
        product(productId);
    }

    @Override
    public void requireAvailableProduct(String productId) {
        requireAvailable(product(productId));
    }

    @Override
    public void requireAvailableListing(String listingId) {
        Listing listing = find(() -> (Listing) catalog.getProduct(listingId))
                .or(() -> find(() -> catalog.getService(listingId)))
                .orElseThrow(() -> new BusinessRuleException("Listing not found: " + listingId));
        requireAvailable(listing);
    }

    @Override
    public List<ProductSpecification> specificationsOf(List<String> productIds) {
        return productIds.stream()
                .flatMap(id -> find(() -> catalog.getProduct(id)).stream()
                        .flatMap(product -> product.getSpecs().stream().map(spec -> toProductSpecification(id, spec))))
                .toList();
    }

    private ProductSpecification toProductSpecification(String productId, Specification spec) {
        String text = spec.unit() == null || spec.unit().isBlank() ? spec.value() : spec.value() + " " + spec.unit();
        return new ProductSpecification(productId, spec.name(), text);
    }

    private Product product(String productId) {
        return find(() -> catalog.getProduct(productId))
                .orElseThrow(() -> new BusinessRuleException("Product not found: " + productId));
    }

    private void requireAvailable(Listing listing) {
        if (listing.getStatus() != ListingStatus.ACTIVE)
            throw new BusinessRuleException("Listing is not active: " + listing.getId());
        if (suppliers.getSupplier(listing.getSupplierId()).isSuspended())
            throw new BusinessRuleException("Supplier is suspended: " + listing.getSupplierId());
    }

    private <T> Optional<T> find(Supplier<T> lookup) {
        try {
            return Optional.of(lookup.get());
        } catch (NotFoundException e) {
            return Optional.empty();
        }
    }
}
