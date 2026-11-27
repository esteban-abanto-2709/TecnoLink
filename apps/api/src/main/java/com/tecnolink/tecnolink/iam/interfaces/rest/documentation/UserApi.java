package com.tecnolink.tecnolink.iam.interfaces.rest.documentation;

import com.tecnolink.tecnolink.iam.application.Session;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;

@Tag(name = "Users", description = "Consulta de usuarios")
public interface UserApi {
    @Operation(summary = "Consultar usuario", description = "Devuelve la sesion de un usuario por su identificador.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "404", description = "Recurso no encontrado"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<Session> get(
            @Parameter(description = "Identificador del usuario", required = true, example = "demo-client") String userId);
}
