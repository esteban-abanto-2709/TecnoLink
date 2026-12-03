package com.tecnolink.tecnolink.shared.infrastructure.documentation.openapi;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.media.Schema;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfiguration {
    @Bean
    public OpenAPI tecnolinkOpenApi() {
        return new OpenAPI().info(new Info()
                .title("TecnoLink API")
                .version("1.0.0")
                .description("API de catalogo, cotizaciones, compras, proveedores y usuarios con DDD y CQRS."));
    }

    @Bean
    public OpenApiCustomizer errorResponses() {
        return openApi -> {
            if (openApi.getPaths() == null) {
                return;
            }
            openApi.getPaths().values().forEach(path -> path.readOperations().forEach(operation -> {
                if (operation.getResponses() == null) {
                    return;
                }
                operation.getResponses().forEach((code, response) -> {
                    if (!code.startsWith("4") && !code.startsWith("5")) {
                        return;
                    }
                    if (response.getContent() != null && response.getContent().containsKey("application/json")) {
                        return;
                    }
                    response.setContent(new Content().addMediaType("application/json",
                            new MediaType().schema(new Schema<>().$ref("#/components/schemas/ApiError"))));
                });
            }));
        };
    }
}
