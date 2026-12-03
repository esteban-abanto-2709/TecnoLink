package com.tecnolink.tecnolink.catalog.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.application.handlers.commands.CategoryCommandHandler;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.GetCategoriesQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetCategoriesQuery;
import com.tecnolink.tecnolink.catalog.interfaces.rest.documentation.CategoryAdminApi;
import com.tecnolink.tecnolink.catalog.interfaces.rest.dto.CategoryStatusRequest;
import com.tecnolink.tecnolink.catalog.interfaces.rest.dto.CreateCategoryRequest;
import com.tecnolink.tecnolink.catalog.interfaces.rest.dto.RenameCategoryRequest;
import com.tecnolink.tecnolink.catalog.interfaces.rest.mappers.CategoryRestMapper;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/admin/categories")
public class CategoryAdminController implements CategoryAdminApi {

    private final CategoryCommandHandler commandHandler;
    private final GetCategoriesQueryHandler queryHandler;

    public CategoryAdminController(
            CategoryCommandHandler commandHandler,
            GetCategoriesQueryHandler queryHandler
    ) {
        this.commandHandler = commandHandler;
        this.queryHandler = queryHandler;
    }

    @Override
    @GetMapping
    public List<CategoryDto> all() {
        return queryHandler.handle(new GetCategoriesQuery(false));
    }

    @Override
    @PostMapping
    public ResponseEntity<CategoryDto> create(
            @Valid @RequestBody CreateCategoryRequest request
    ) {
        CategoryDto created = commandHandler.handle(
                CategoryRestMapper.toCommand(request)
        );

        return ResponseEntity
                .status(201)
                .body(created);
    }

    @Override
    @PatchMapping("/{id}")
    public CategoryDto rename(
            @PathVariable String id,
            @Valid @RequestBody RenameCategoryRequest request
    ) {
        return commandHandler.handle(
                CategoryRestMapper.toCommand(id, request)
        );
    }

    @Override
    @PatchMapping("/{id}/status")
    public CategoryDto changeStatus(
            @PathVariable String id,
            @Valid @RequestBody CategoryStatusRequest request
    ) {
        return commandHandler.handle(
                CategoryRestMapper.toCommand(id, request)
        );
    }
}
