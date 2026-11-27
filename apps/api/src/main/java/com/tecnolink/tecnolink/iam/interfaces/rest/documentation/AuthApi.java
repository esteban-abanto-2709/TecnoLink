package com.tecnolink.tecnolink.iam.interfaces.rest.documentation;

import com.tecnolink.tecnolink.iam.application.Session;
import com.tecnolink.tecnolink.iam.interfaces.rest.resources.LoginRequest;
import com.tecnolink.tecnolink.iam.interfaces.rest.resources.RegisterRequest;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;

@Tag(name = "Auth", description = "Registro e inicio de sesion")
public interface AuthApi {
    @Operation(summary = "Registrar cuenta", description = "Registra un cliente o un proveedor y devuelve su sesion. El proveedor nace pendiente de verificacion.")
    @ApiResponses({
        @ApiResponse(responseCode = "201", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida"),
        @ApiResponse(responseCode = "409", description = "El correo o el RUC ya estan registrados"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<Session> register(RegisterRequest r);

    @Operation(summary = "Iniciar sesion", description = "Valida correo y contrasena y devuelve la sesion del usuario.")
    @ApiResponses({
        @ApiResponse(responseCode = "200", description = "Operacion exitosa"),
        @ApiResponse(responseCode = "400", description = "Solicitud invalida"),
        @ApiResponse(responseCode = "401", description = "Correo o contrasena incorrectos"),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<Session> login(LoginRequest r);
}
