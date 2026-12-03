package com.tecnolink.tecnolink.suppliers.interfaces.rest.documentation;

import com.tecnolink.tecnolink.suppliers.application.dtos.SupplierDto;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.ReviewSupplierRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import java.util.List;

@Tag(name = "Admin suppliers", description = "Revision de proveedores por el administrador")
public interface AdminSupplierApi {
    @Operation(summary = "Listar proveedores", description = "Devuelve todos los proveedores con su estado de revision.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<SupplierDto> all();

    @Operation(summary = "Revisar proveedor", description = "Cambia el estado de un proveedor y guarda la nota de la revision.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida"),
        @ApiResponse(responseCode = "404", description = "Proveedor inexistente"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    SupplierDto review(
            @Parameter(description = "Identificador del proveedor", required = true, example = "techperu") String id,
            ReviewSupplierRequest request);
}
