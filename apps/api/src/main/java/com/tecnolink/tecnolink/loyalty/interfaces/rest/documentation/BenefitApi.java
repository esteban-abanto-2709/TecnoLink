package com.tecnolink.tecnolink.loyalty.interfaces.rest.documentation;

import com.tecnolink.tecnolink.loyalty.domain.model.aggregates.Benefit;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@Tag(name = "Benefits", description = "Beneficios canjeables con puntos")
public interface BenefitApi {
    @Operation(summary = "Listar beneficios", description = "Devuelve los beneficios que se pueden canjear con puntos.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<Benefit> all();
}
