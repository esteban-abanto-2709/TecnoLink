package com.tecnolink.tecnolink.shared.infrastructure.documentation.openapi;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.PathItem;
import io.swagger.v3.oas.models.Paths;
import io.swagger.v3.oas.models.media.Content;
import io.swagger.v3.oas.models.media.MediaType;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

class OpenApiConfigurationTest {

    @Test
    void addsApiErrorToErrorResponsesWithoutJsonContent() {
        ApiResponses responses = new ApiResponses()
                .addApiResponse("200", new ApiResponse().description("ok"))
                .addApiResponse("404", new ApiResponse().description("missing"))
                .addApiResponse("400", new ApiResponse().description("bad").content(new Content()
                        .addMediaType("application/json", new MediaType().example("custom"))));
        OpenAPI openApi = new OpenAPI().paths(new Paths().addPathItem("/x",
                new PathItem().get(new Operation().responses(responses))));

        new OpenApiConfiguration().errorResponses().customise(openApi);

        assertEquals("#/components/schemas/ApiError",
                responses.get("404").getContent().get("application/json").getSchema().get$ref());
        assertEquals("custom", responses.get("400").getContent().get("application/json").getExample());
        assertNull(responses.get("200").getContent());
    }
}
