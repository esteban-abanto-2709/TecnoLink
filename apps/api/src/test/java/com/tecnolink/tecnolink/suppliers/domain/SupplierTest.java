package com.tecnolink.tecnolink.suppliers.domain;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import com.tecnolink.tecnolink.suppliers.domain.model.enums.SupplierStatus;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class SupplierTest {
    private static Supplier supplier(SupplierStatus status) {
        return new Supplier("techperu", "Ana", "Diaz", "ventas@techperu.pe", "password123", null,
                LocalDate.of(2026, 11, 27), true, "20123456789", "TechPeru", "Lima", "Miraflores", "equipos", 2020,
                status, null, null);
    }
    @Test
    void reviewChangesTheStatusAndTrimsTheNote() {
        Supplier supplier = supplier(SupplierStatus.PENDING);

        supplier.review(SupplierStatus.SUSPENDED, "  falta RUC  ");

        assertThat(supplier.getStatus()).isEqualTo(SupplierStatus.SUSPENDED);
        assertThat(supplier.getReviewNote()).isEqualTo("falta RUC");
        assertThat(supplier.getReviewedOn()).isNotNull();
    }

    @Test
    void verifiedAndSuspendedComeFromTheStatus() {
        Supplier verified = supplier(SupplierStatus.VERIFIED);
        Supplier suspended = supplier(SupplierStatus.SUSPENDED);
        Supplier pending = supplier(SupplierStatus.PENDING);

        assertThat(verified.isVerified()).isTrue();
        assertThat(verified.isSuspended()).isFalse();
        assertThat(suspended.isVerified()).isFalse();
        assertThat(suspended.isSuspended()).isTrue();
        assertThat(pending.isVerified()).isFalse();
        assertThat(pending.isSuspended()).isFalse();
    }

    @Test
    void rejectsAReviewWithoutStatus() {
        Supplier supplier = supplier(SupplierStatus.PENDING);

        assertThatExceptionOfType(BusinessRuleException.class).isThrownBy(() -> supplier.review(null, "falta RUC"));
    }
}
