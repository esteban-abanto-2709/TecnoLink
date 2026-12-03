package com.tecnolink.tecnolink.catalog.application;

import com.tecnolink.tecnolink.catalog.application.commands.CreateCategoryCommand;
import com.tecnolink.tecnolink.catalog.application.commands.RenameCategoryCommand;
import com.tecnolink.tecnolink.catalog.application.commands.SetCategoryActiveCommand;
import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.application.handlers.commands.CategoryCommandHandler;
import com.tecnolink.tecnolink.catalog.domain.events.CategoryCreatedEvent;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Category;
import com.tecnolink.tecnolink.catalog.domain.model.enums.CategoryKind;
import com.tecnolink.tecnolink.catalog.domain.repositories.CategoryRepository;
import com.tecnolink.tecnolink.shared.domain.events.DomainEventDispatcher;
import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;
import com.tecnolink.tecnolink.shared.domain.exceptions.NotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

class CategoryCommandHandlerTest {

    private static final CategoryKind KIND = CategoryKind.PRODUCT;

    private final List<Category> stored = new ArrayList<>();
    private final List<Object> dispatched = new ArrayList<>();
    private CategoryCommandHandler handler;

    @BeforeEach
    void setUp() {
        CategoryRepository repository = new CategoryRepository() {
            public List<Category> findAll() {
                return List.copyOf(stored);
            }

            public Optional<Category> findById(String id) {
                return stored.stream().filter(c -> c.getId().equals(id)).findFirst();
            }

            public Category save(Category category) {
                stored.removeIf(c -> c.getId().equals(category.getId()));
                stored.add(category);
                return category;
            }
        };
        DomainEventDispatcher dispatcher = aggregate -> dispatched.addAll(aggregate.pullDomainEvents());
        handler = new CategoryCommandHandler(repository, dispatcher);
    }

    @Test
    void createUsesAccentFreeSlugAndDispatchesEvent() {
        CategoryDto dto = handler.handle(new CreateCategoryCommand("Cámaras Web", KIND));

        assertThat(dto.id()).isEqualTo("camaras-web");
        assertThat(dispatched).hasSize(1).first().isInstanceOf(CategoryCreatedEvent.class);
    }

    @Test
    void createWithRepeatedNameFailsEvenWithOtherAccentOrCase() {
        handler.handle(new CreateCategoryCommand("Cámaras", KIND));

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> handler.handle(new CreateCategoryCommand("CAMARAS", KIND)));
    }

    @Test
    void createWithRepeatedIdFailsEvenWithOtherName() {
        stored.add(new Category("monitores", "Pantallas", KIND, null));

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> handler.handle(new CreateCategoryCommand("Monitores", KIND)))
                .withMessage("Category monitores already exists");
    }

    @Test
    void renameToItsOwnNameWithOtherAccentWorks() {
        stored.add(new Category("camaras", "Camaras", KIND, null));

        CategoryDto dto = handler.handle(new RenameCategoryCommand("camaras", "Cámaras"));

        assertThat(dto.name()).isEqualTo("Cámaras");
    }

    @Test
    void renameToAnotherCategorysNameFails() {
        stored.add(new Category("camaras", "Camaras", KIND, null));
        stored.add(new Category("monitores", "Monitores", KIND, null));

        assertThatExceptionOfType(BusinessRuleException.class)
                .isThrownBy(() -> handler.handle(new RenameCategoryCommand("camaras", "MONITORES")));
    }

    @Test
    void deactivateAndActivate() {
        stored.add(new Category("camaras", "Camaras", KIND, null));

        assertThat(handler.handle(new SetCategoryActiveCommand("camaras", false)).active()).isFalse();
        assertThat(handler.handle(new SetCategoryActiveCommand("camaras", true)).active()).isTrue();
    }

    @Test
    void missingCategoryIsNotFound() {
        assertThatExceptionOfType(NotFoundException.class)
                .isThrownBy(() -> handler.handle(new RenameCategoryCommand("nada", "X")));
        assertThatExceptionOfType(NotFoundException.class)
                .isThrownBy(() -> handler.handle(new SetCategoryActiveCommand("nada", true)));
    }

    @Test
    void publicConstructorRegistersNoEvents() {
        assertThat(new Category("a", "A", KIND, null).pullDomainEvents()).isEmpty();
    }
}
