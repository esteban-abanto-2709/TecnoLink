package com.tecnolink.tecnolink.reviews.interfaces.rest.documentation;

import com.tecnolink.tecnolink.reviews.application.ReviewView;
import com.tecnolink.tecnolink.reviews.application.TargetReviews;
import com.tecnolink.tecnolink.reviews.interfaces.rest.resources.CreateReviewRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;

@Tag(name = "Reviews", description = "Resenas de productos, servicios y proveedores")
public interface ReviewApi {
    @Operation(summary = "Listar resenas", description = "Devuelve las resenas de un producto, servicio o proveedor, de la mas nueva a la mas antigua, con su promedio.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Falta el parametro targetId"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    TargetReviews list(
            @Parameter(description = "Identificador del producto, servicio o proveedor", required = true, example = "lenovo-ideapad-3") String targetId);

    @Operation(summary = "Publicar resena", description = "Publica la resena de un cliente y le suma puntos de fidelidad.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida, autor que no es cliente o destino inexistente"),
        @ApiResponse(responseCode = "409", description = "El cliente ya reseno ese destino"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<ReviewView> create(CreateReviewRequest request);
}
