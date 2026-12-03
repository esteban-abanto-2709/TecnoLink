package com.tecnolink.tecnolink.catalog.interfaces.rest;

import com.tecnolink.tecnolink.catalog.application.dtos.TechServiceDto;
import com.tecnolink.tecnolink.catalog.application.handlers.queries.TechServiceQueryHandler;
import com.tecnolink.tecnolink.catalog.application.queries.GetTechServiceQuery;
import com.tecnolink.tecnolink.catalog.application.queries.GetTechServicesQuery;
import com.tecnolink.tecnolink.catalog.interfaces.rest.documentation.TechServiceApi;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/services")
public class TechServiceController implements TechServiceApi {

    private final TechServiceQueryHandler techServiceQueryHandler;

    public TechServiceController(TechServiceQueryHandler techServiceQueryHandler) {
        this.techServiceQueryHandler = techServiceQueryHandler;
    }

    @Override
    @GetMapping
    public List<TechServiceDto> getTechServices() {
        return techServiceQueryHandler.handle(
                new GetTechServicesQuery()
        );
    }

    @Override
    @GetMapping("/{id}")
    public TechServiceDto getTechService(
            @PathVariable String id
    ) {
        return techServiceQueryHandler.handle(
                new GetTechServiceQuery(id)
        );
    }
}
