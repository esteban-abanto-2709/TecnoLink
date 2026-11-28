package com.tecnolink.tecnolink.catalog.domain;

import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Product;
import com.tecnolink.tecnolink.catalog.domain.model.enums.ListingStatus;
import com.tecnolink.tecnolink.catalog.domain.model.valueobjects.Specification;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.ConflictException;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class ProductTest {
    private static final Specification RAM = new Specification("RAM", "16", "GB");

    private static Product product(List<Specification> specs) {
        return new Product("laptop", "Laptop", "Lenovo", "IdeaPad", "laptops", "techperu", 100, "nueva",
                List.of(), LocalDate.of(2026, 11, 27), ListingStatus.ACTIVE, 1, specs);
    }

    @Test
    void rejectsRepeatedSpecificationNames() {
        List<Specification> repeated = List.of(RAM, new Specification("ram", "8", "GB"));
        Product product = product(List.of(RAM));

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> product(repeated))
                .withMessage("Specification ram is repeated");
        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> product.update("Laptop", "Lenovo", 100, "nueva", repeated, null))
                .withMessage("Specification ram is repeated");
    }

    @Test
    void updateReplacesTheSpecifications() {
        Specification disk = new Specification("Disco", "512", "GB");
        Product product = product(List.of(RAM));

        product.update("Laptop", "Lenovo", 100, "nueva", List.of(disk), null);

        assertThat(product.getSpecs()).containsExactly(disk);
    }

    @Test
    void updateWithoutSpecificationsKeepsThem() {
        Product product = product(List.of(RAM));

        product.update("Laptop", "Lenovo", 100, "nueva", null, null);

        assertThat(product.getSpecs()).containsExactly(RAM);
    }

    @Test
    void updateChangesTheStock() {
        Product product = product(List.of(RAM));

        product.update("Laptop", "Lenovo", 100, "nueva", null, 5);

        assertThat(product.getStock()).isEqualTo(5);
    }

    @Test
    void updateWithoutStockKeepsIt() {
        Product product = product(List.of(RAM));

        product.update("Laptop", "Lenovo", 100, "nueva", null, null);

        assertThat(product.getStock()).isEqualTo(1);
    }

    @Test
    void updateRejectsNegativeStock() {
        Product product = product(List.of(RAM));

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> product.update("Laptop", "Lenovo", 100, "nueva", null, -1))
                .withMessage("Product stock cannot be negative");
    }

    @Test
    void decreaseStockSubtractsTheQuantity() {
        Product product = product(List.of(RAM));
        product.update("Laptop", "Lenovo", 100, "nueva", null, 10);

        product.decreaseStock(3);

        assertThat(product.getStock()).isEqualTo(7);
    }

    @Test
    void decreaseStockCanEmptyIt() {
        Product product = product(List.of(RAM));
        product.update("Laptop", "Lenovo", 100, "nueva", null, 10);

        product.decreaseStock(10);

        assertThat(product.getStock()).isZero();
    }

    @Test
    void decreaseStockRejectsMoreThanAvailable() {
        Product product = product(List.of(RAM));
        product.update("Laptop", "Lenovo", 100, "nueva", null, 10);

        assertThatExceptionOfType(ConflictException.class)
                .isThrownBy(() -> product.decreaseStock(11))
                .withMessage("Not enough stock for product laptop");
        assertThat(product.getStock()).isEqualTo(10);
    }
}
