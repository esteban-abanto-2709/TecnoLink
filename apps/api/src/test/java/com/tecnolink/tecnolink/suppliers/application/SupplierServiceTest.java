package com.tecnolink.tecnolink.suppliers.application;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Product;
import com.tecnolink.tecnolink.catalog.domain.model.valueobjects.Specification;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import com.tecnolink.tecnolink.suppliers.domain.model.enums.SupplierStatus;
import com.tecnolink.tecnolink.suppliers.domain.repositories.SupplierRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyDouble;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SupplierServiceTest {
    @Mock
    private SupplierRepository supplierRepository;
    @Mock
    private CatalogService catalogService;
    @InjectMocks
    private SupplierService service;

    private static Supplier supplier(SupplierStatus status) {
        return new Supplier("techperu", "Ana", "Diaz", "ventas@techperu.pe", "password123", null,
                LocalDate.of(2026, 11, 27), true, "20123456789", "TechPeru", "Lima", "Miraflores", "equipos", 2020,
                status, null, null);
    }
    @Test
    void aSuspendedSupplierCannotPublish() {
        when(supplierRepository.findById("techperu")).thenReturn(Optional.of(supplier(SupplierStatus.SUSPENDED)));

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> service.publishProduct("techperu", "Laptop", "Lenovo", "laptops", 100, "nueva",
                        null, 0))
                .withMessage("Supplier techperu is suspended");

        verify(catalogService, never()).createProduct(any(), any(), any(), any(), anyDouble(), any(), any(),
                anyInt());
    }

    @Test
    void publishPassesTheSpecificationsToTheCatalog() {
        List<Specification> specs = List.of(new Specification("RAM", "16", "GB"));
        when(supplierRepository.findById("techperu")).thenReturn(Optional.of(supplier(SupplierStatus.VERIFIED)));

        service.publishProduct("techperu", "Laptop", "Lenovo", "laptops", 100, "nueva", specs, 0);

        verify(catalogService).createProduct("techperu", "Laptop", "Lenovo", "laptops", 100, "nueva", specs, 0);
    }

    @Test
    void publishPassesTheStockToTheCatalog() {
        when(supplierRepository.findById("techperu")).thenReturn(Optional.of(supplier(SupplierStatus.VERIFIED)));

        service.publishProduct("techperu", "Laptop", "Lenovo", "laptops", 100, "nueva", null, 7);

        verify(catalogService).createProduct("techperu", "Laptop", "Lenovo", "laptops", 100, "nueva", null, 7);
    }

    @Test
    void editingAnotherSuppliersProductIsNotFound() {
        Product product = mock(Product.class);
        when(product.getSupplierId()).thenReturn("compumax");
        when(supplierRepository.findById("techperu")).thenReturn(Optional.of(supplier(SupplierStatus.VERIFIED)));
        when(catalogService.getProduct("lenovo-ideapad-3")).thenReturn(product);

        assertThatExceptionOfType(NotFoundException.class).isThrownBy(() -> service.editProduct(
                "techperu", "lenovo-ideapad-3", "Laptop", "Lenovo", 100, "nueva", null, 5));

        verify(catalogService, never()).updateProduct(any(), any(), any(), anyDouble(), any(), any(), any());
    }

    @Test
    void anUnknownSupplierIsNotFound() {
        when(supplierRepository.findById("missing")).thenReturn(Optional.empty());

        assertThatExceptionOfType(NotFoundException.class).isThrownBy(() -> service.getSupplier("missing"));
    }

    @Test
    void findSupplierNameIsEmptyForAnUnknownId() {
        when(supplierRepository.findById("missing")).thenReturn(Optional.empty());

        assertThat(service.findSupplierName("missing")).isEmpty();
    }
}
