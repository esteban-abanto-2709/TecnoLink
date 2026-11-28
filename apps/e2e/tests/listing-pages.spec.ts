import { expect, test } from "@playwright/test";

import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("la ficha de un equipo muestra sus datos", async ({ page }) => {
  await page.goto("/products/lenovo-ideapad-3");
  await expect(
    page.getByRole("heading", { level: 1, name: "Laptop Lenovo IdeaPad 3 15" })
  ).toBeVisible();
  await expect(page.getByText("Marca: Lenovo")).toBeVisible();
  await expect(page.getByText("Quedan 10 unidades")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Especificaciones" })
  ).toBeVisible();
  await expect(page.locator("dl > div").first()).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Reseñas", exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Importaciones TechPerú", { exact: true })
  ).toBeVisible();
});

test("la ficha de un servicio muestra modalidad y cobertura", async ({
  page,
}) => {
  await page.goto("/services/soporte-domicilio");
  await expect(
    page.getByRole("heading", { level: 1, name: "Soporte técnico a domicilio" })
  ).toBeVisible();
  await expect(
    page.getByText("Modalidad de cobro", { exact: true })
  ).toBeVisible();
  await expect(
    page.getByText("Zona de cobertura", { exact: true })
  ).toBeVisible();
});

test("el perfil del proveedor muestra su oferta y reseñas", async ({
  page,
}) => {
  await page.goto("/suppliers/techperu");
  await expect(
    page.getByRole("heading", { level: 1, name: "Importaciones TechPerú" })
  ).toBeVisible();
  const listings = [
    "Lenovo IdeaPad 3 15",
    "HP Pavilion 14",
    "Monitor Samsung Essential 27",
    "Impresora Epson EcoTank L3250",
  ];
  for (const name of listings) {
    await expect(page.getByRole("link", { name })).toBeVisible();
  }
  await expect(
    page.getByRole("heading", { name: "Reseñas del proveedor" })
  ).toBeVisible();
});

test("un id que no existe responde 404", async ({ page }) => {
  for (const path of ["/products/no-existe", "/suppliers/no-existe"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(404);
  }
});
