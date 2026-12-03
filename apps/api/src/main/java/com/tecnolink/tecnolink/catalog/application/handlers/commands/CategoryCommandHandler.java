package com.tecnolink.tecnolink.catalog.application.handlers.commands;

import com.tecnolink.tecnolink.catalog.application.CatalogText;
import com.tecnolink.tecnolink.catalog.application.assemblers.CategoryAssembler;
import com.tecnolink.tecnolink.catalog.application.commands.CreateCategoryCommand;
import com.tecnolink.tecnolink.catalog.application.commands.RenameCategoryCommand;
import com.tecnolink.tecnolink.catalog.application.commands.SetCategoryActiveCommand;
import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Category;
import com.tecnolink.tecnolink.catalog.domain.repositories.CategoryRepository;
import com.tecnolink.tecnolink.shared.domain.events.DomainEventDispatcher;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class CategoryCommandHandler {

    private final CategoryRepository categoryRepository;
    private final DomainEventDispatcher domainEventDispatcher;

    public CategoryCommandHandler(
            CategoryRepository categoryRepository,
            DomainEventDispatcher domainEventDispatcher
    ) {
        this.categoryRepository = categoryRepository;
        this.domainEventDispatcher = domainEventDispatcher;
    }

    public CategoryDto handle(CreateCategoryCommand command) {

        if (command.name() == null || command.name().isBlank()) {
            throw new BusinessRuleException("Category name is required");
        }

        checkCategoryNameIsFree(command.name(), null);

        String id = CatalogText.slugify(command.name());
        if (id.isEmpty()) {
            id = "categoria-" + System.currentTimeMillis();
        }
        if (categoryRepository.findById(id).isPresent()) {
            throw new BusinessRuleException("Category " + id + " already exists");
        }

        Category category = Category.create(id, command.name(), command.kind(), null);

        Category savedCategory = categoryRepository.save(category);

        domainEventDispatcher.dispatch(category);

        return CategoryAssembler.toDto(savedCategory);
    }

    public CategoryDto handle(RenameCategoryCommand command) {

        Category category = categoryRepository
                .findById(command.categoryId())
                .orElseThrow(() ->
                        new NotFoundException(
                                "Category " + command.categoryId() + " not found"
                        )
                );

        checkCategoryNameIsFree(
                command.name(),
                command.categoryId()
        );

        category.rename(command.name());

        Category savedCategory =
                categoryRepository.save(category);

        return CategoryAssembler.toDto(savedCategory);
    }

    public CategoryDto handle(SetCategoryActiveCommand command) {

        Category category = categoryRepository
                .findById(command.categoryId())
                .orElseThrow(() ->
                        new NotFoundException(
                                "Category " + command.categoryId() + " not found"
                        )
                );

        if (command.active()) {
            category.activate();
        } else {
            category.deactivate();
        }

        Category savedCategory =
                categoryRepository.save(category);

        return CategoryAssembler.toDto(savedCategory);
    }

    private void checkCategoryNameIsFree(
            String name,
            String exceptId
    ) {

        if (name == null || name.isBlank()) {
            throw new BusinessRuleException(
                    "Category name is required"
            );
        }

        String target = CatalogText.normalize(name.trim());

        for (Category category : categoryRepository.findAll()) {

            if (!category.getId().equals(exceptId)
                    && CatalogText.normalize(category.getName()).equals(target)) {

                throw new BusinessRuleException(
                        "Category " + name.trim() + " already exists"
                );
            }
        }
    }
}
