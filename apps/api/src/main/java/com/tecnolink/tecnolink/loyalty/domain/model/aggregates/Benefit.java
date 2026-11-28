package com.tecnolink.tecnolink.loyalty.domain.model.aggregates;

import com.tecnolink.tecnolink.shared.domain.exceptions.BusinessRuleException;

public class Benefit {
    private final String id;
    private final String name;
    private final String description;
    private final int cost;

    public Benefit(String id, String name, String description, int cost) {
        if (id == null || id.isBlank()) {
            throw new BusinessRuleException("Benefit id is required");
        }
        if (name == null || name.isBlank()) {
            throw new BusinessRuleException("Benefit name is required");
        }
        if (cost <= 0) {
            throw new BusinessRuleException("Benefit cost must be greater than zero");
        }
        this.id = id;
        this.name = name;
        this.description = description;
        this.cost = cost;
    }

    public String getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getDescription() {
        return description;
    }

    public int getCost() {
        return cost;
    }
}
