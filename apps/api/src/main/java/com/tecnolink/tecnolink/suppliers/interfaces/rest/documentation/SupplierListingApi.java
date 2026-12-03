package com.tecnolink.tecnolink.suppliers.interfaces.rest.documentation;

import com.tecnolink.tecnolink.catalog.application.dtos.ProductDto;
import com.tecnolink.tecnolink.catalog.application.dtos.TechServiceDto;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.PublishProductRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.PublishServiceRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.UpdateProductRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.UpdateServiceRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;

@Tag(name = "Supplier listings", description = "Publicaciones del proveedor")
public interface SupplierListingApi {
    @Operation(summary = "Publicar producto", description = "Publica un producto a nombre del proveedor. Las especificaciones son opcionales. El stock es opcional (0 a 9999); si no se envia, queda en 0.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Body invalido o especificacion repetida, categoria inactiva o de otro tipo, o proveedor suspendido"),
        @ApiResponse(responseCode = "404", description = "Proveedor o categoria inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<ProductDto> publishProduct(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String supplierId,
            PublishProductRequest request);

    @Operation(summary = "Editar producto", description = "Actualiza un producto del proveedor. Las especificaciones son opcionales; al editar, si no se envian, se conservan las actuales. El stock es opcional (0 a 9999); si no se envia, se conserva el actual.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Body invalido o especificacion repetida, o proveedor suspendido"),
        @ApiResponse(responseCode = "404", description = "Proveedor o publicacion inexistente, o publicacion de otro proveedor"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ProductDto editProduct(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String supplierId,
            @Parameter(description = "Identificador del producto", required = true) String productId,
            UpdateProductRequest request);

    @Operation(summary = "Publicar servicio", description = "Publica un servicio a nombre del proveedor.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida, categoria inactiva o de otro tipo, o proveedor suspendido"),
        @ApiResponse(responseCode = "404", description = "Proveedor o categoria inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<TechServiceDto> publishService(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String supplierId,
            PublishServiceRequest request);

    @Operation(summary = "Editar servicio", description = "Actualiza un servicio del proveedor.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida, categoria inactiva o de otro tipo, o proveedor suspendido"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida o proveedor suspendido"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    TechServiceDto editService(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String supplierId,
            @Parameter(description = "Identificador del servicio", required = true) String serviceId,
            UpdateServiceRequest request);
}
