package com.tecnolink.tecnolink.suppliers.interfaces.rest.documentation;

import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Product;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.TechService;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;

@Tag(name = "Suppliers", description = "Perfil publico de los proveedores y su oferta")
public interface SupplierApi {
    @Operation(summary = "Listar proveedores", description = "Devuelve todos los proveedores.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<Supplier> all();

    @Operation(summary = "Consultar proveedor", description = "Devuelve el perfil de un proveedor.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "404", description = "Proveedor inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    Supplier one(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String id);

    @Operation(summary = "Listar productos del proveedor", description = "Devuelve los productos publicados por un proveedor.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "404", description = "Proveedor inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<Product> products(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String id);

    @Operation(summary = "Listar servicios del proveedor", description = "Devuelve los servicios publicados por un proveedor.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "404", description = "Proveedor inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<TechService> services(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String id);
}
