package com.tecnolink.tecnolink.catalog.interfaces.rest.documentation;

import com.tecnolink.tecnolink.catalog.application.dtos.ProductDto;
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

@Tag(name = "Products", description = "Operaciones de gestion y consulta de productos del catalogo")
public interface ProductApi {

    @Operation(summary = "Listar productos", description = "Obtiene todos los productos registrados en el catalogo.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        array = @ArraySchema(schema = @Schema(implementation = ProductDto.class)),
                        examples = @ExampleObject(value = """
                                [
                                  {
                                    "id": "acer-aspire-3",
                                    "name": "Laptop Acer Aspire 3",
                                    "brand": "Acer",
                                    "model": null,
                                    "categoryId": "laptops",
                                    "supplierId": "compuzone",
                                    "price": 1549.0,
                                    "description": "La opción de entrada para tareas de ofimática, navegación y clases virtuales.",
                                    "images": [],
                                    "publishedOn": "2026-09-01",
                                    "status": "ACTIVE",
                                    "stock": 10,
                                    "specs": [
                                      {"name": "Procesador", "value": "Intel Core i3-1215U", "unit": null},
                                      {"name": "RAM", "value": "8 GB DDR4", "unit": null}
                                    ]
                                  }
                                ]
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    List<ProductDto> getProducts();

    @Operation(summary = "Consultar producto", description = "Obtiene el detalle de un producto mediante su identificador.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ProductDto.class),
                        examples = @ExampleObject(value = """
                                {
                                  "id": "acer-aspire-3",
                                  "name": "Laptop Acer Aspire 3",
                                  "brand": "Acer",
                                  "model": null,
                                  "categoryId": "laptops",
                                  "supplierId": "compuzone",
                                  "price": 1549.0,
                                  "description": "La opción de entrada para tareas de ofimática, navegación y clases virtuales.",
                                  "images": [],
                                  "publishedOn": "2026-09-01",
                                  "status": "ACTIVE",
                                  "stock": 10,
                                  "specs": [
                                    {"name": "Procesador", "value": "Intel Core i3-1215U", "unit": null},
                                    {"name": "RAM", "value": "8 GB DDR4", "unit": null}
                                  ]
                                }
                                """))),
        @ApiResponse(
                responseCode = "404",
                description = "Producto inexistente",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = @ExampleObject(value = """
                                {"error": "Product nope not found"}
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ProductDto getProduct(
            @Parameter(description = "Identificador del producto", required = true, example = "acer-aspire-3") String id);
}
