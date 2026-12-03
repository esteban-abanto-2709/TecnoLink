package com.tecnolink.tecnolink.catalog.interfaces.rest.documentation;

import com.tecnolink.tecnolink.catalog.application.dtos.TechServiceDto;
import com.tecnolink.tecnolink.shared.interfaces.rest.ApiError;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.ArraySchema;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;

@Tag(name = "Tech Services", description = "Operaciones de gestion y consulta de servicios tecnologicos")
public interface TechServiceApi {

    @Operation(
            summary = "Listar servicios tecnologicos",
            description = "Obtiene todos los servicios tecnologicos registrados en el catalogo.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        array = @ArraySchema(schema = @Schema(implementation = TechServiceDto.class)),
                        examples = @ExampleObject(value = """
                                [
                                  {
                                    "id": "mantenimiento-laptop",
                                    "name": "Mantenimiento preventivo de laptop",
                                    "categoryId": "support",
                                    "supplierId": "soportelima",
                                    "price": 90.0,
                                    "description": "Limpieza interna, cambio de pasta térmica y revisión general del equipo.",
                                    "images": [],
                                    "publishedOn": "2026-09-01",
                                    "status": "ACTIVE",
                                    "pricing": "FIXED",
                                    "coverage": "Surco, San Borja, Miraflores y alrededores",
                                    "modality": null,
                                    "estimatedDuration": null
                                  }
                                ]
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<TechServiceDto> getTechServices();

    @Operation(
            summary = "Consultar servicio tecnologico",
            description = "Obtiene el detalle de un servicio tecnologico mediante su identificador.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = TechServiceDto.class),
                        examples = @ExampleObject(value = """
                                {
                                  "id": "mantenimiento-laptop",
                                  "name": "Mantenimiento preventivo de laptop",
                                  "categoryId": "support",
                                  "supplierId": "soportelima",
                                  "price": 90.0,
                                  "description": "Limpieza interna, cambio de pasta térmica y revisión general del equipo.",
                                  "images": [],
                                  "publishedOn": "2026-09-01",
                                  "status": "ACTIVE",
                                  "pricing": "FIXED",
                                  "coverage": "Surco, San Borja, Miraflores y alrededores",
                                  "modality": null,
                                  "estimatedDuration": null
                                }
                                """))),
        @ApiResponse(
                responseCode = "404",
                description = "Servicio inexistente",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = @ExampleObject(value = """
                                {"error": "Service nope not found"}
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    TechServiceDto getTechService(
            @Parameter(description = "Identificador del servicio tecnologico", required = true, example = "mantenimiento-laptop")
            String id);
}
