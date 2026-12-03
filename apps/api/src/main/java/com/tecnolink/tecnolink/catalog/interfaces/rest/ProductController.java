package com.tecnolink.tecnolink.catalog.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.dtos.ProductDto;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.ProductQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetProductQuery;
import com.tecnolink.tecnolink.catalog.application.queries.GetProductsQuery;
import com.tecnolink.tecnolink.catalog.interfaces.rest.documentation.ProductApi;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/products")
public class ProductController implements ProductApi {

    private final ProductQueryHandler productQueryHandler;

    public ProductController(ProductQueryHandler productQueryHandler) {
        this.productQueryHandler = productQueryHandler;
    }

    @Override
    @GetMapping
    public List<ProductDto> getProducts() {
        return productQueryHandler.handle(
                new GetProductsQuery()
        );
    }

    @Override
    @GetMapping("/{id}")
    public ProductDto getProduct(
            @PathVariable String id
    ) {
        return productQueryHandler.handle(
                new GetProductQuery(id)
        );
    }
}
