import { expect, test } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("el comparador pide sesión de cliente", async ({ page }) => {
  await page.goto("/compare");
  await expect(
    page.getByText("Inicia sesión como cliente para comparar equipos.")
  ).toBeVisible();
});

test("el cliente compara dos equipos y ve las diferencias", async ({
  page,
}) => {
  await signInAs(page, "client");

  for (const id of ["lenovo-ideapad-3", "hp-pavilion-14"]) {
    await page.goto(`/products/${id}`);
    await page.getByRole("button", { name: "Comparar", exact: true }).click();
    await expect(
      page.getByRole("button", { name: "En el comparador" })
    ).toBeVisible();
  }

  await page.goto("/compare");
  await expect(
    page.getByRole("link", { name: "Laptop Lenovo IdeaPad 3 15" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Laptop HP Pavilion 14" })
  ).toBeVisible();
  await expect(
    page.getByRole("row").filter({
      has: page.getByRole("rowheader", { name: "Marca", exact: true }),
    })
  ).toHaveClass(/bg-secondary\/40/);

  await page
    .getByRole("button", {
      name: "Quitar Laptop HP Pavilion 14 del comparador",
    })
    .click();
  await expect(
    page.getByText("Falta al menos un equipo más para poder comparar.")
  ).toBeVisible();
});
