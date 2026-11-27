package com.tecnolink.tecnolink.suppliers.interfaces.rest;

import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Product;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.TechService;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.domain.model.aggregates.Supplier;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.documentation.SupplierApi;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/suppliers")
public class SupplierController implements SupplierApi {

    private final SupplierService supplierService;

    public SupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @Override
    @GetMapping
    public List<Supplier> all() {
        return supplierService.getSuppliers();
    }

    @Override
    @GetMapping("/{id}")
    public Supplier one(@PathVariable String id) {
        return supplierService.getSupplier(id);
    }

    @Override
    @GetMapping("/{id}/products")
    public List<Product> products(@PathVariable String id) {
        return supplierService.getProducts(id);
    }

    @Override
    @GetMapping("/{id}/services")
    public List<TechService> services(@PathVariable String id) {
        return supplierService.getServices(id);
    }
}
