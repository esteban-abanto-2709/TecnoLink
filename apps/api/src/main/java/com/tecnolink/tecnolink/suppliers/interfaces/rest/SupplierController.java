package com.tecnolink.tecnolink.suppliers.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.assemblers.ProductAssembler;
import com.tecnolink.tecnolink.catalog.application.assemblers.TechServiceAssembler;
import com.tecnolink.tecnolink.catalog.application.dtos.ProductDto;
import com.tecnolink.tecnolink.catalog.application.dtos.TechServiceDto;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.application.assemblers.SupplierAssembler;
import com.tecnolink.tecnolink.suppliers.application.dtos.SupplierDto;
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
    public List<SupplierDto> all() {
        return supplierService.getSuppliers().stream().map(SupplierAssembler::toDto).toList();
    }

    @Override
    @GetMapping("/{id}")
    public SupplierDto one(@PathVariable String id) {
        return SupplierAssembler.toDto(supplierService.getSupplier(id));
    }

    @Override
    @GetMapping("/{id}/products")
    public List<ProductDto> products(@PathVariable String id) {
        return supplierService.getProducts(id).stream().map(ProductAssembler::toDto).toList();
    }

    @Override
    @GetMapping("/{id}/services")
    public List<TechServiceDto> services(@PathVariable String id) {
        return supplierService.getServices(id).stream().map(TechServiceAssembler::toDto).toList();
    }
}
