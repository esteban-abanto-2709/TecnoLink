package com.tecnolink.tecnolink.orders.interfaces.rest.documentation;

import com.tecnolink.tecnolink.orders.application.OrderView;
import com.tecnolink.tecnolink.orders.interfaces.rest.resources.CreateOrderRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;

import java.util.List;

@Tag(name = "Orders", description = "Compra simulada y pedidos del cliente")
public interface OrderApi {
    @Operation(summary = "Listar pedidos", description = "Devuelve los pedidos del cliente, del mas reciente al mas antiguo.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "404", description = "El usuario no es un cliente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<OrderView> list(
            @Parameter(description = "Identificador del cliente", required = true, example = "demo-client") String userId);

    @Operation(summary = "Crear pedido", description = "Registra una compra simulada con los precios del catalogo y suma un punto por cada S/ 10 del total.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Item inexistente, no disponible o repetido, o body invalido"),
        @ApiResponse(responseCode = "404", description = "El usuario no es un cliente"),
        @ApiResponse(responseCode = "409", description = "Stock insuficiente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<OrderView> create(
            @Parameter(description = "Identificador del cliente", required = true, example = "demo-client") String userId,
            CreateOrderRequest request);
}
