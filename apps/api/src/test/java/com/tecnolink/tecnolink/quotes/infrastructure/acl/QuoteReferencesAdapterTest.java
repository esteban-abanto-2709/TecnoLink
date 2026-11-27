package com.tecnolink.tecnolink.quotes.infrastructure.acl;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Product;
import com.tecnolink.tecnolink.catalog.domain.model.valueobjects.Specification;
import com.tecnolink.tecnolink.iam.application.AuthService;
import com.tecnolink.tecnolink.quotes.domain.valueobjects.ProductSpecification;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class QuoteReferencesAdapterTest {
    private final CatalogService catalog = mock(CatalogService.class);
    private final QuoteReferencesAdapter adapter =
            new QuoteReferencesAdapter(mock(AuthService.class), catalog, mock(SupplierService.class));

    @Test
    void specificationsOfJoinsValueAndUnitAndSkipsUnknownProducts() {
        Product product = mock(Product.class);
        when(product.getSpecs()).thenReturn(List.of(
                new Specification("RAM", "16", "GB"),
                new Specification("CPU", "R5", null)));
        when(catalog.getProduct("a")).thenReturn(product);
        when(catalog.getProduct("b")).thenThrow(new NotFoundException("Product b not found"));

        assertThat(adapter.specificationsOf(List.of("a", "b"))).containsExactly(
                new ProductSpecification("a", "RAM", "16 GB"),
                new ProductSpecification("a", "CPU", "R5"));
    }
}
