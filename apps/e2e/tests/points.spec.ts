import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

function section(page: Page, name: string) {
  return page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name }) });
}

test("mis puntos muestra el estado del seed", async ({ page }) => {
  await signInAs(page, "client");
  await page.goto("/points");

  await expect(page.getByText("Saldo disponible").locator("+ p")).toHaveText(
    "191"
  );
  await expect(
    section(page, "Movimientos").getByRole("listitem")
  ).toHaveCount(4);
  await expect(
    section(page, "Beneficios ya usados").getByRole("heading", {
      name: "Envío gratis en tu próxima compra",
    })
  ).toBeVisible();
  await expect(
    section(page, "Beneficios disponibles")
      .getByRole("listitem")
      .filter({ hasText: "Cupón de S/ 50 de descuento" })
      .getByRole("button", { name: "Canjear" })
  ).toBeDisabled();
});

test("el cliente canjea un beneficio", async ({ page }) => {
  const benefit = "Respuesta prioritaria a tus cotizaciones";
  await signInAs(page, "client");
  await page.goto("/points");

  await section(page, "Beneficios disponibles")
    .getByRole("listitem")
    .filter({ hasText: benefit })
    .getByRole("button", { name: "Canjear" })
    .click();

  await expect(page.getByText("Saldo disponible").locator("+ p")).toHaveText(
    "41"
  );
  await expect(
    section(page, "Beneficios ya usados").getByRole("heading", {
      name: benefit,
    })
  ).toBeVisible();
  await expect(
    section(page, "Movimientos").getByText(`Canje: ${benefit}`)
  ).toBeVisible();
});
