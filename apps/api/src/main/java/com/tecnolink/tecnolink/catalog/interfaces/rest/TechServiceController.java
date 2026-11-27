package com.tecnolink.tecnolink.catalog.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.dtos.TechServiceDto;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.TechServiceQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetTechServiceQuery;
import com.tecnolink.tecnolink.catalog.application.queries.GetTechServicesQuery;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/services")
@Tag(
        name = "Tech Services",
        description = "Operaciones de gestión y consulta de servicios tecnológicos"
)
public class TechServiceController {

    private final TechServiceQueryHandler techServiceQueryHandler;

    public TechServiceController(TechServiceQueryHandler techServiceQueryHandler) {
        this.techServiceQueryHandler = techServiceQueryHandler;
    }

    @GetMapping
    @Operation(
            summary = "Listar servicios tecnológicos",
            description = "Obtiene todos los servicios tecnológicos registrados en el catálogo."
    )
    public List<TechServiceDto> getTechServices() {
        return techServiceQueryHandler.handle(
                new GetTechServicesQuery()
        );
    }

    @GetMapping("/{id}")
    @Operation(
            summary = "Consultar servicio tecnológico",
            description = "Obtiene el detalle de un servicio tecnológico mediante su identificador."
    )
    public TechServiceDto getTechService(
            @Parameter(description = "Identificador del servicio tecnológico")
            @PathVariable String id
    ) {
        return techServiceQueryHandler.handle(
                new GetTechServiceQuery(id)
        );
    }
}