import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

function categoryRow(page: Page, name: string) {
  return page
    .getByRole("main")
    .getByRole("listitem")
    .filter({ has: page.getByText(name, { exact: true }) });
}

function categoryFilter(page: Page, name: string) {
  return page
    .locator("aside > div")
    .filter({ has: page.getByRole("heading", { name: "Categoría" }) })
    .getByRole("link", { name, exact: true });
}

test("el panel muestra los totales del seed", async ({ page }) => {
  await signInAs(page, "admin");
  await page.goto("/admin");
  const main = page.getByRole("main");

  const metrics = [
    { label: "Categorías activas", value: "9 de 9" },
    { label: "Proveedores por revisar", value: "2 de 5" },
    { label: "Publicaciones en el catálogo", value: "20" },
  ];
  for (const { label, value } of metrics) {
    await expect(
      main.getByText(label, { exact: true }).locator("..").locator("p").first()
    ).toHaveText(value);
  }
});

test("el admin crea una categoría y se validan nombre corto y duplicado", async ({
  page,
}) => {
  await signInAs(page, "admin");
  await page.goto("/admin/categories");
  await page
    .getByRole("main")
    .getByRole("button", { name: "Nueva categoría" })
    .click();
  const dialog = page.getByRole("dialog", { name: "Nueva categoría" });
  const name = dialog.getByLabel("Nombre");
  const create = dialog.getByRole("button", { name: "Crear" });

  await name.fill("TV");
  await create.click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "El nombre necesita al menos 3 caracteres."
  );

  await name.fill("laptops");
  await create.click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Ya existe una categoría con ese nombre."
  );

  await name.fill("Tablets");
  await dialog.getByRole("radio", { name: "Equipos" }).click();
  await create.click();
  await expect(dialog).toBeHidden();
  await expect(
    categoryRow(page, "Tablets").getByText("Activa", { exact: true })
  ).toBeVisible();
});

test("el admin renombra una categoría y el catálogo usa el nombre nuevo", async ({
  page,
}) => {
  const renamed = "Redes y conectividad";
  await signInAs(page, "admin");
  await page.goto("/admin/categories");
  await categoryRow(page, "Redes")
    .getByRole("button", { name: "Editar" })
    .click();
  const dialog = page.getByRole("dialog", { name: "Editar categoría" });
  await dialog.getByLabel("Nombre").fill(renamed);
  await dialog.getByRole("button", { name: "Guardar" }).click();
  await expect(dialog).toBeHidden();
  await expect(categoryRow(page, renamed)).toBeVisible();

  await page.goto("/search");
  await expect(categoryFilter(page, renamed)).toBeVisible();
  await expect(categoryFilter(page, "Redes")).toHaveCount(0);
});

test("desactivar una categoría la saca del catálogo y reactivarla la devuelve", async ({
  page,
}) => {
  await signInAs(page, "admin");
  await page.goto("/admin/categories");
  const row = categoryRow(page, "Impresoras");
  await row.getByRole("button", { name: "Desactivar" }).click();
  await expect(row.getByText("Desactivada", { exact: true })).toBeVisible();

  await page.goto("/search");
  await expect(page.getByText("18 resultados", { exact: true })).toBeVisible();
  await expect(categoryFilter(page, "Impresoras")).toHaveCount(0);

  await page.goto("/search?q=epson");
  await expect(
    page.getByRole("heading", { name: "Sin coincidencias" })
  ).toBeVisible();

  await page.goto("/admin/categories");
  await row.getByRole("button", { name: "Reactivar" }).click();
  await expect(row.getByText("Activa", { exact: true })).toBeVisible();

  await page.goto("/search");
  await expect(page.getByText("20 resultados", { exact: true })).toBeVisible();
});
