package com.tecnolink.tecnolink.loyalty.interfaces.rest.documentation;

import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.PointsMovement;
import com.tecnolink.tecnolink.loyalty.domain.model.valueobjects.PointsSummary;
import com.tecnolink.tecnolink.loyalty.interfaces.rest.dto.RedeemBenefitRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;

@Tag(name = "Points", description = "Saldo y canje de puntos de fidelizacion")
public interface PointsApi {
    @Operation(summary = "Consultar puntos", description = "Devuelve el saldo, los movimientos y los beneficios ya canjeados de un cliente.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "404", description = "El usuario no es un cliente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    PointsSummary summary(
            @Parameter(description = "Identificador del cliente", required = true, example = "demo-client") String userId);

    @Operation(summary = "Canjear beneficio", description = "Canjea un beneficio con los puntos del cliente y devuelve el movimiento.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Saldo insuficiente, beneficio ya canjeado o body invalido"),
        @ApiResponse(responseCode = "404", description = "Cliente o beneficio inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<PointsMovement> redeem(
            @Parameter(description = "Identificador del cliente", required = true, example = "demo-client") String userId,
            RedeemBenefitRequest request);
}
