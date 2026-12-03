package com.tecnolink.tecnolink.suppliers.interfaces.rest;

import com.tecnolink.tecnolink.suppliers.application.SupplierService;
import com.tecnolink.tecnolink.suppliers.application.assemblers.SupplierAssembler;
import com.tecnolink.tecnolink.suppliers.application.dtos.SupplierDto;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.documentation.AdminSupplierApi;
import com.tecnolink.tecnolink.suppliers.interfaces.rest.dto.ReviewSupplierRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/suppliers")
public class AdminSupplierController implements AdminSupplierApi {

    private final SupplierService supplierService;

    public AdminSupplierController(SupplierService supplierService) {
        this.supplierService = supplierService;
    }

    @Override
    @GetMapping
    public List<SupplierDto> all() {
        return supplierService.getSuppliers().stream().map(SupplierAssembler::toDto).toList();
    }

    @Override
    @PatchMapping("/{id}/review")
    public SupplierDto review(@PathVariable String id, @Valid @RequestBody ReviewSupplierRequest request) {
        return SupplierAssembler.toDto(supplierService.reviewSupplier(id, request.status(), request.note()));
    }
}
