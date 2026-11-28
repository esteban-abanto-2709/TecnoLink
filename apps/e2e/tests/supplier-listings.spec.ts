import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

async function chooseCategory(page: Page, name: string) {
  await page
    .getByRole("main")
    .getByRole("combobox", { name: "Categoría" })
    .click();
  await page.getByRole("option", { name, exact: true }).click();
}

test("el proveedor publica un equipo con especificaciones", async ({
  page,
}) => {
  await signInAs(page, "supplier");
  await page.goto("/supplier/listings/new");
  const main = page.getByRole("main");
  const specs = main.getByRole("group", { name: "Especificaciones" });

  await main.getByRole("radio", { name: "Un equipo" }).click();
  await main
    .getByLabel("Nombre", { exact: true })
    .first()
    .fill("Laptop Dell Inspiron 15");
  await main.getByLabel("Marca").fill("Dell");
  await chooseCategory(page, "Laptops");
  await main.getByLabel("Precio (S/)").fill("2799");
  await main.getByLabel("Stock (unidades)").fill("-1");
  await specs.getByLabel("Nombre").fill("Memoria RAM");
  await specs.getByLabel("Valor").fill("16");
  await specs.getByLabel("Unidad").fill("GB");

  await main.getByLabel("Descripción").fill("Corta");
  await main.getByRole("button", { name: "Publicar", exact: true }).click();
  await expect(main.getByRole("alert")).toHaveText(
    "La descripción necesita al menos 20 caracteres."
  );

  await main
    .getByLabel("Descripción")
    .fill("Laptop de 15 pulgadas para trabajo de oficina y clases.");
  await main.getByRole("button", { name: "Publicar", exact: true }).click();
  await expect(main.getByRole("alert")).toHaveText(
    "El stock tiene que ser un número entero entre 0 y 9999."
  );

  await main.getByLabel("Stock (unidades)").fill("5");
  await main.getByRole("button", { name: "Publicar", exact: true }).click();
  await expect(
    main.getByRole("heading", { name: "Publicación creada" })
  ).toBeVisible();

  await main.getByRole("button", { name: "Ver ficha pública" }).click();
  await expect(page).toHaveURL(/\/products\//);
  await expect(
    page.getByRole("heading", { level: 1, name: "Laptop Dell Inspiron 15" })
  ).toBeVisible();
  await expect(main.getByText("Marca: Dell")).toBeVisible();
  await expect(main.getByText("Quedan 5 unidades")).toBeVisible();
  await expect(
    main.getByText("Memoria RAM", { exact: true }).locator("+ dd")
  ).toHaveText("16 GB");

  await page.goto("/search?q=dell");
  await expect(page.getByText("1 resultado", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Laptop Dell Inspiron 15" })
  ).toBeVisible();
});

test("el proveedor publica un servicio por hora", async ({ page }) => {
  const name = "Configuración de redes domésticas";
  await signInAs(page, "supplier");
  await page.goto("/supplier/listings/new");
  const main = page.getByRole("main");

  await main.getByRole("radio", { name: "Un servicio" }).click();
  await main.getByLabel("Nombre", { exact: true }).fill(name);
  await chooseCategory(page, "Soporte técnico");
  await main.getByLabel("Precio (S/)").fill("80");
  await main.getByRole("radio", { name: "Por hora" }).click();
  await main.getByLabel("Zona de cobertura").fill("Lima Metropolitana");
  await main
    .getByLabel("Descripción")
    .fill("Configuración de router, repetidores y red wifi en el hogar.");
  await main.getByRole("button", { name: "Publicar", exact: true }).click();

  await main.getByRole("button", { name: "Ver ficha pública" }).click();
  await expect(page).toHaveURL(/\/services\//);
  await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  await expect(main.getByText("S/ 80 por hora").first()).toBeVisible();
  await expect(
    main.getByText("Modalidad de cobro", { exact: true }).locator("+ dd")
  ).toHaveText("Se cobra por hora trabajada, con un mínimo de una hora.");
  await expect(
    main.getByText("Zona de cobertura", { exact: true }).locator("+ dd")
  ).toHaveText("Lima Metropolitana");
});

test("el proveedor edita el precio de una publicación", async ({ page }) => {
  await signInAs(page, "supplier");
  await page.goto("/supplier/listings");
  const main = page.getByRole("main");

  await main
    .getByRole("listitem")
    .filter({ hasText: "Laptop HP Pavilion 14" })
    .getByRole("button", { name: "Editar" })
    .click();
  await expect(main.getByLabel("Stock (unidades)")).toHaveValue("10");
  await main.getByLabel("Precio (S/)").fill("2299");
  await main.getByRole("button", { name: "Guardar cambios" }).click();
  await expect(
    main.getByRole("heading", { name: "Cambios guardados" })
  ).toBeVisible();

  await page.goto("/products/hp-pavilion-14");
  await expect(main.getByText("S/ 2,299").first()).toBeVisible();
});
