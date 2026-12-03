package com.tecnolink.tecnolink.loyalty.interfaces.rest;

import com.tecnolink.tecnolink.loyalty.application.LoyaltyService;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsAccount;
import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class PointsControllerTest {
    @Mock
    private LoyaltyService service;

    private static PointsMovement movement() {
        return new PointsMovement("m1", "demo-client", LocalDate.of(2026, 11, 27), "Canje: Descuento", -100, "b1");
    }

    private MockMvc mvc() {
        return MockMvcBuilders.standaloneSetup(new PointsController(service)).build();
    }

    @Test
    void summaryExposesOnlyThePublicFields() throws Exception {
        PointsMovement earned =
                new PointsMovement("m0", "demo-client", LocalDate.of(2026, 11, 1), "Compra", 150, null);
        when(service.getAccount("demo-client"))
                .thenReturn(new PointsAccount("demo-client", List.of(earned, movement())));

        mvc().perform(get("/api/v1/users/demo-client/points"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(50))
                .andExpect(jsonPath("$.usedBenefits[0]").value("b1"))
                .andExpect(jsonPath("$.movements[0].id").value("m1"))
                .andExpect(jsonPath("$.movements[0].date").exists())
                .andExpect(jsonPath("$.movements[0].description").value("Canje: Descuento"))
                .andExpect(jsonPath("$.movements[0].points").value(-100))
                .andExpect(jsonPath("$.movements[0].benefitId").value("b1"))
                .andExpect(jsonPath("$.movements[0].userId").doesNotExist())
                .andExpect(jsonPath("$.movements[0].type").doesNotExist());
    }

    @Test
    void redeemReturnsCreatedWithOnlyThePublicFields() throws Exception {
        when(service.redeem("demo-client", "b1")).thenReturn(movement());

        mvc().perform(post("/api/v1/users/demo-client/points/redemptions")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"benefitId\":\"b1\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value("m1"))
                .andExpect(jsonPath("$.benefitId").value("b1"))
                .andExpect(jsonPath("$.userId").doesNotExist())
                .andExpect(jsonPath("$.type").doesNotExist());
    }
}
