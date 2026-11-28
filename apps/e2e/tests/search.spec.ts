import { expect, test, type Page } from "@playwright/test";

import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

function resultCount(page: Page, text: string) {
  return page.getByText(text, { exact: true });
}

function filterLink(page: Page, group: string, name: string) {
  return page
    .locator("aside > div")
    .filter({ has: page.getByRole("heading", { name: group }) })
    .getByRole("link", { name, exact: true });
}

test("el catálogo completo muestra las 20 publicaciones", async ({ page }) => {
  await page.goto("/search");
  await expect(resultCount(page, "20 resultados")).toBeVisible();
});

test("la búsqueda del header encuentra por nombre", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await header
    .getByRole("searchbox", { name: "Buscar equipos y servicios" })
    .fill("lenovo");
  await header.getByRole("button", { name: "Buscar", exact: true }).click();
  await expect(page).toHaveURL(/q=lenovo/);
  await expect(
    page.getByRole("heading", { name: "Resultados para «lenovo»" })
  ).toBeVisible();
  await expect(resultCount(page, "1 resultado")).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Laptop Lenovo IdeaPad 3 15" })
  ).toBeVisible();
});

test("el buscador del header conserva el término", async ({ page }) => {
  await page.goto("/search?q=lenovo");
  const searchbox = page
    .getByRole("banner")
    .getByRole("searchbox", { name: "Buscar equipos y servicios" });
  await expect(searchbox).toHaveValue("lenovo");
  await searchbox.fill("epson");
  await searchbox.press("Enter");
  await expect(page).toHaveURL(/q=epson/);
  await expect(searchbox).toHaveValue("epson");
  await page.goto("/");
  await expect(searchbox).toHaveValue("");
});

test("la búsqueda encuentra por proveedor y sin tildes", async ({ page }) => {
  await page.goto("/search?q=techperu");
  await expect(resultCount(page, "4 resultados")).toBeVisible();
  await page.goto("/search?q=instalacion");
  await expect(resultCount(page, "2 resultados")).toBeVisible();
});

test("una búsqueda sin coincidencias lo dice", async ({ page }) => {
  await page.goto("/search?q=zzzz");
  await expect(
    page.getByRole("heading", { name: "Sin coincidencias" })
  ).toBeVisible();
});

test("los filtros se combinan y se limpian", async ({ page }) => {
  await page.goto("/search");
  const steps = [
    { group: "Tipo", name: "Servicios", count: "6 resultados" },
    { group: "Tipo", name: "Todos", count: "20 resultados" },
    { group: "Categoría", name: "Laptops", count: "4 resultados" },
    { group: "Categoría", name: "Todos", count: "20 resultados" },
    { group: "Precio", name: "Hasta S/ 500", count: "7 resultados" },
    { group: "Tipo", name: "Equipos", count: "3 resultados" },
  ];
  for (const { group, name, count } of steps) {
    await test.step(`${group}: ${name}`, async () => {
      await filterLink(page, group, name).click();
      await expect(filterLink(page, group, name)).toHaveAttribute(
        "aria-current",
        "true"
      );
      await expect(resultCount(page, count)).toBeVisible();
    });
  }
  await page.getByRole("button", { name: "Limpiar filtros" }).click();
  await expect(resultCount(page, "20 resultados")).toBeVisible();
});
