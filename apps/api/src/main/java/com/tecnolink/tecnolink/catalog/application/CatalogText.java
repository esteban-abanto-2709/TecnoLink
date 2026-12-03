package com.tecnolink.tecnolink.catalog.application;

import java.text.Normalizer;

public final class CatalogText {

    private CatalogText() {
    }

    public static String slugify(String text) {
        return normalize(text.trim())
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
    }

    public static String normalize(String text) {
        return Normalizer.normalize(text, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase();
    }
}
