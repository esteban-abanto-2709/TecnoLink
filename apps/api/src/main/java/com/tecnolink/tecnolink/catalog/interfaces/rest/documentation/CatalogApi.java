package com.tecnolink.tecnolink.catalog.interfaces.rest.documentation;

import com.tecnolink.tecnolink.catalog.application.dtos.CatalogItemDto;
import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.domain.model.enums.CategoryKind;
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

@Tag(name = "Catalog", description = "Operaciones de consulta del catalogo de TecnoLink")
public interface CatalogApi {

    @Operation(summary = "Listar categorias", description = "Obtiene todas las categorias disponibles en el catalogo.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        array = @ArraySchema(schema = @Schema(implementation = CategoryDto.class)),
                        examples = @ExampleObject(value = """
                                [
                                  {"id": "laptops", "name": "Laptops", "kind": "PRODUCT", "active": true, "description": "Laptops"},
                                  {"id": "support", "name": "Soporte técnico", "kind": "SERVICE", "active": true, "description": "Soporte técnico"}
                                ]
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<CategoryDto> categories();

    @Operation(
            summary = "Buscar y filtrar catalogo",
            description = "Permite consultar el catalogo utilizando texto, categoria, tipo y rango de precios.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        array = @ArraySchema(schema = @Schema(implementation = CatalogItemDto.class)),
                        examples = @ExampleObject(value = """
                                [
                                  {
                                    "id": "acer-aspire-3",
                                    "kind": "PRODUCT",
                                    "name": "Laptop Acer Aspire 3",
                                    "categoryId": "laptops",
                                    "supplierId": "compuzone",
                                    "price": 1549.0,
                                    "pricing": null,
                                    "description": "La opción de entrada para tareas de ofimática, navegación y clases virtuales."
                                  }
                                ]
                                """))),
        @ApiResponse(
                responseCode = "400",
                description = "Filtro con un valor invalido",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = @ExampleObject(value = """
                                {"error": "Invalid value for parameter kind"}
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<CatalogItemDto> search(
            @Parameter(description = "Texto de busqueda", example = "laptop") String query,
            @Parameter(description = "Identificador de categoria", example = "laptops") String categoryId,
            @Parameter(description = "Tipo de categoria", example = "PRODUCT") CategoryKind kind,
            @Parameter(description = "Precio minimo", example = "500") Double minPrice,
            @Parameter(description = "Precio maximo", example = "5000") Double maxPrice);
}
