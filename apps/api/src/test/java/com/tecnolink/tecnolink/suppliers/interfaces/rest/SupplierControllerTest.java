package com.tecnolink.tecnolink.suppliers.interfaces.rest;

import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import com.tecnolink.tecnolink.suppliers.domain.model.enums.SupplierStatus;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class SupplierControllerTest {
    @Mock
    private SupplierService service;

    private static Supplier supplier() {
        return new Supplier("techperu", "Ana", "Diaz", "ventas@techperu.pe", "password123", "999888777",
                LocalDate.of(2026, 11, 27), true, "20123456789", "TechPeru", "Lima", "Miraflores", "equipos", 2020,
                SupplierStatus.VERIFIED, null, null);
    }

    private static void assertPublicFields(ResultActions result, String prefix) throws Exception {
        result.andExpect(status().isOk())
                .andExpect(jsonPath(prefix + ".id").value("techperu"))
                .andExpect(jsonPath(prefix + ".name").value("TechPeru"))
                .andExpect(jsonPath(prefix + ".ruc").value("20123456789"))
                .andExpect(jsonPath(prefix + ".phone").value("999888777"))
                .andExpect(jsonPath(prefix + ".district").value("Miraflores"))
                .andExpect(jsonPath(prefix + ".verified").value(true))
                .andExpect(jsonPath(prefix + ".status").value("VERIFIED"))
                .andExpect(jsonPath(prefix + ".password").doesNotExist())
                .andExpect(jsonPath(prefix + ".email").doesNotExist())
                .andExpect(jsonPath(prefix + ".firstName").doesNotExist())
                .andExpect(jsonPath(prefix + ".lastName").doesNotExist())
                .andExpect(jsonPath(prefix + ".region").doesNotExist())
                .andExpect(jsonPath(prefix + ".registeredOn").doesNotExist())
                .andExpect(jsonPath(prefix + ".active").doesNotExist());
    }

    @Test
    void listExposesOnlyThePublicFields() throws Exception {
        when(service.getSuppliers()).thenReturn(List.of(supplier()));
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new SupplierController(service)).build();

        assertPublicFields(mvc.perform(get("/api/v1/suppliers")), "$[0]");
    }

    @Test
    void oneExposesOnlyThePublicFields() throws Exception {
        when(service.getSupplier("techperu")).thenReturn(supplier());
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new SupplierController(service)).build();

        assertPublicFields(mvc.perform(get("/api/v1/suppliers/techperu")), "$");
    }

    @Test
    void adminListExposesOnlyTheReviewFields() throws Exception {
        when(service.getSuppliers()).thenReturn(List.of(supplier()));
        MockMvc mvc = MockMvcBuilders.standaloneSetup(new AdminSupplierController(service)).build();

        assertPublicFields(mvc.perform(get("/api/v1/admin/suppliers")), "$[0]");
    }
}
