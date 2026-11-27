package com.tecnolink.tecnolink.catalog.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.dtos.ProductDto;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.ProductQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetProductQuery;
import com.tecnolink.tecnolink.catalog.application.queries.GetProductsQuery;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
@Tag(
        name = "Products",
        description = "Operaciones de gestión y consulta de productos del catálogo"
)
public class ProductController {

    private final ProductQueryHandler productQueryHandler;

    public ProductController(ProductQueryHandler productQueryHandler) {
        this.productQueryHandler = productQueryHandler;
    }

    @GetMapping
    @Operation(
            summary = "Listar productos",
            description = "Obtiene todos los productos registrados en el catálogo."
    )
    public List<ProductDto> getProducts() {
        return productQueryHandler.handle(
                new GetProductsQuery()
        );
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Consultar producto",
            description = "Obtiene el detalle de un producto mediante su identificador."
    )
    public ProductDto getProduct(
            @Parameter(description = "Identificador del producto")
            @PathVariable String id
    ) {
        return productQueryHandler.handle(
                new GetProductQuery(id)
        );
    }
}