package com.tecnolink.tecnolink.suppliers.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.assemblers.ProductAssembler;
import com.tecnolink.tecnolink.catalog.application.assemblers.TechServiceAssembler;
import com.tecnolink.tecnolink.catalog.application.dtos.ProductDto;
import com.tecnolink.tecnolink.catalog.application.dtos.TechServiceDto;
import com.tecnolink.tecnolink.catalog.domain.model.valueobjects.Specification;
import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.documentation.SupplierListingApi;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.PublishProductRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.PublishServiceRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.SpecificationRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.UpdateProductRequest;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.UpdateServiceRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/suppliers/{supplierId}")
public class SupplierListingController implements SupplierListingApi {

    private final SupplierService supplierService;

    public SupplierListingController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @Override
    @PostMapping("/products")
    public ResponseEntity<ProductDto> publishProduct(@PathVariable String supplierId,
                                                     @Valid @RequestBody PublishProductRequest request) {
        return ResponseEntity.status(201).body(ProductAssembler.toDto(supplierService.publishProduct(
                supplierId, request.name(), request.brand(),
                request.categoryId(), request.price(), request.description(), toSpecs(request.specs()),
                request.stock() == null ? 0 : request.stock())));
    }

    @Override
    @PutMapping("/products/{productId}")
    public ProductDto editProduct(@PathVariable String supplierId, @PathVariable String productId,
                               @Valid @RequestBody UpdateProductRequest request) {
        return ProductAssembler.toDto(supplierService.editProduct(
                supplierId, productId, request.name(), request.brand(),
                request.price(), request.description(), toSpecs(request.specs()), request.stock()));
    }

    @Override
    @PostMapping("/services")
    public ResponseEntity<TechServiceDto> publishService(@PathVariable String supplierId,
                                                         @Valid @RequestBody PublishServiceRequest request) {
        return ResponseEntity.status(201).body(TechServiceAssembler.toDto(supplierService.publishService(
                supplierId, request.name(), request.categoryId(),
                request.price(), request.pricing(), request.description(), request.coverage())));
    }

    @Override
    @PutMapping("/services/{serviceId}")
    public TechServiceDto editService(@PathVariable String supplierId, @PathVariable String serviceId,
                                   @Valid @RequestBody UpdateServiceRequest request) {
        return TechServiceAssembler.toDto(supplierService.editService(
                supplierId, serviceId, request.name(), request.price(),
                request.pricing(), request.description(), request.coverage()));
    }

    private static List<Specification> toSpecs(List<SpecificationRequest> specs) {
        if (specs == null) {
            return null;
        }
        return specs.stream()
                .map(spec -> new Specification(spec.name(), spec.value(), spec.unit()))
                .toList();
    }
}
