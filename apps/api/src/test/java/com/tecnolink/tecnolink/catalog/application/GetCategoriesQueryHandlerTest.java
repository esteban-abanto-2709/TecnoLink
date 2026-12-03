package com.tecnolink.tecnolink.catalog.application;

import com.tecnolink.tecnolink.catalog.application.dtos.CategoryDto;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.GetCategoriesQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetCategoriesQuery;
import com.tecnolink.tecnolink.catalog.domain.model.aggregates.Category;
import com.tecnolink.tecnolink.catalog.domain.model.enums.CategoryKind;
import com.tecnolink.tecnolink.catalog.domain.repositories.CategoryRepository;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class GetCategoriesQueryHandlerTest {

    private GetCategoriesQueryHandler handler() {
        CategoryKind kind = CategoryKind.PRODUCT;
        Category inactive = new Category("b", "B", kind, null);
        inactive.deactivate();
        CategoryRepository repository = mock(CategoryRepository.class);
        when(repository.findAll()).thenReturn(List.of(new Category("a", "A", kind, null), inactive));
        return new GetCategoriesQueryHandler(repository);
    }

    @Test
    void activeOnlyFiltersInactive() {
        assertThat(handler().handle(new GetCategoriesQuery(true))).extracting(CategoryDto::id).containsExactly("a");
    }

    @Test
    void allReturnsEverything() {
        assertThat(handler().handle(new GetCategoriesQuery(false))).extracting(CategoryDto::id)
                .containsExactly("a", "b");
    }
}
