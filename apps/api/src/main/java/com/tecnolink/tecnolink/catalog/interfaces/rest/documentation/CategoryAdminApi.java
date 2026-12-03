package com.tecnolink.tecnolink.catalog.interfaces.rest.documentation;

import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.interfaces.rest.dto.CategoryStatusRequest;
import com.tecnolink.tecnolink.catalog.interfaces.rest.dto.CreateCategoryRequest;
import com.tecnolink.tecnolink.catalog.interfaces.rest.dto.RenameCategoryRequest;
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
import org.springframework.http.ResponseEntity;

import java.util.List;

@Tag(name = "Category Administration", description = "Operaciones administrativas para la gestion de categorias")
public interface CategoryAdminApi {

    @Operation(summary = "Listar categorias", description = "Obtiene todas las categorias registradas en el catalogo.")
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
    List<CategoryDto> all();

    @Operation(summary = "Crear categoria", description = "Registra una nueva categoria en el catalogo.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "201",
                description = "Categoria creada",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = CategoryDto.class),
                        examples = @ExampleObject(value = """
                                {"id": "tablets", "name": "Tablets", "kind": "PRODUCT", "active": true, "description": null}
                                """))),
        @ApiResponse(
                responseCode = "400",
                description = "Body invalido o nombre repetido",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = {
                            @ExampleObject(name = "Nombre repetido", value = """
                                    {"error": "Category Laptops already exists"}
                                    """),
                            @ExampleObject(name = "Body invalido", value = """
                                    {"errors": ["name: must not be blank"]}
                                    """)
                        })),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    ResponseEntity<CategoryDto> create(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Datos de la nueva categoria",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = CreateCategoryRequest.class),
                            examples = @ExampleObject(value = """
                                    {"name": "Tablets", "kind": "PRODUCT"}
                                    """)))
            CreateCategoryRequest request);

    @Operation(summary = "Renombrar categoria", description = "Actualiza el nombre de una categoria existente.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = CategoryDto.class),
                        examples = @ExampleObject(value = """
                                {"id": "laptops", "name": "Laptops y notebooks", "kind": "PRODUCT", "active": true, "description": "Laptops"}
                                """))),
        @ApiResponse(
                responseCode = "400",
                description = "Body invalido o nombre repetido",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = {
                            @ExampleObject(name = "Nombre repetido", value = """
                                    {"error": "Category Laptops already exists"}
                                    """),
                            @ExampleObject(name = "Body invalido", value = """
                                    {"errors": ["name: must not be blank"]}
                                    """)
                        })),
        @ApiResponse(
                responseCode = "404",
                description = "Categoria inexistente",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = @ExampleObject(value = """
                                {"error": "Category nope not found"}
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    CategoryDto rename(
            @Parameter(description = "Identificador de la categoria", required = true, example = "laptops") String id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Nuevo nombre de la categoria",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = RenameCategoryRequest.class),
                            examples = @ExampleObject(value = """
                                    {"name": "Laptops y notebooks"}
                                    """)))
            RenameCategoryRequest request);

    @Operation(summary = "Activar o desactivar categoria", description = "Permite cambiar el estado activo de una categoria.")
    @ApiResponses({
        @ApiResponse(
                responseCode = "200",
                description = "Operacion exitosa",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = CategoryDto.class),
                        examples = @ExampleObject(value = """
                                {"id": "laptops", "name": "Laptops", "kind": "PRODUCT", "active": false, "description": "Laptops"}
                                """))),
        @ApiResponse(
                responseCode = "400",
                description = "Body invalido",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = @ExampleObject(value = """
                                {"errors": ["active: must not be null"]}
                                """))),
        @ApiResponse(
                responseCode = "404",
                description = "Categoria inexistente",
                content = @Content(
                        mediaType = "application/json",
                        schema = @Schema(implementation = ApiError.class),
                        examples = @ExampleObject(value = """
                                {"error": "Category nope not found"}
                                """))),
        @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    CategoryDto changeStatus(
            @Parameter(description = "Identificador de la categoria", required = true, example = "laptops") String id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Estado activo de la categoria",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = CategoryStatusRequest.class),
                            examples = @ExampleObject(value = """
                                    {"active": false}
                                    """)))
            CategoryStatusRequest request);
}
