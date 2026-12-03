package com.tecnolink.tecnolink.catalog.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.CatalogService;
import com.tecnolink.tecnolink.catalog.application.dtos.CatalogItemDto;
import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.GetCategoriesQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetCategoriesQuery;
import com.tecnolink.tecnolink.catalog.domain.model.enums.CategoryKind;
import com.tecnolink.tecnolink.catalog.interfaces.rest.documentation.CatalogApi;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class CatalogController implements CatalogApi {

    private final CatalogService catalogService;
    private final SupplierService supplierService;
    private final GetCategoriesQueryHandler categoriesQueryHandler;

    public CatalogController(
            CatalogService catalogService,
            SupplierService supplierService,
            GetCategoriesQueryHandler categoriesQueryHandler
    ) {
        this.catalogService = catalogService;
        this.categoriesQueryHandler = categoriesQueryHandler;
        this.supplierService = supplierService;
    }

    @Override
    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return categoriesQueryHandler.handle(new GetCategoriesQuery(true));
    }

    @Override
    @GetMapping("/catalog")
    public List<CatalogItemDto> search(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String categoryId,
            @RequestParam(required = false) CategoryKind kind,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice
    ) {
        Map<String, String> supplierNames = new HashMap<>();

        for (Supplier supplier : supplierService.getSuppliers()) {
            supplierNames.put(
                    supplier.getId(),
                    supplier.getName()
            );
        }

        return catalogService.search(
                query,
                categoryId,
                kind,
                minPrice,
                maxPrice,
                supplierNames
        );
    }
}
