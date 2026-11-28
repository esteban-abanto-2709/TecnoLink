import { expect, test } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("el cliente reseña lo que compró y gana puntos", async ({ page }) => {
  const comment = "Imprime rápido y la tinta rinde muchísimo.";
  await signInAs(page, "client");
  await page.goto("/orders");

  const line = page
    .getByRole("main")
    .getByRole("listitem")
    .filter({ hasText: "Impresora Epson EcoTank L3250" });
  await line.getByRole("button", { name: "Dejar reseña" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Comentario").fill("Corta");
  await dialog.getByRole("button", { name: "Publicar reseña" }).click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Escribe al menos 10 caracteres para que la reseña sirva."
  );

  await dialog.getByRole("button", { name: "4 de 5 estrellas" }).click();
  await dialog.getByLabel("Comentario").fill(comment);
  await dialog.getByRole("button", { name: "Publicar reseña" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    line.getByText("Reseña registrada · +50 puntos")
  ).toBeVisible();

  await page.goto("/products/epson-l3250");
  await expect(page.getByRole("main").getByText(comment)).toBeVisible();

  await page.goto("/points");
  await expect(page.getByText("Saldo disponible").locator("+ p")).toHaveText(
    "241"
  );
  const movements = page.locator("section").filter({
    has: page.getByRole("heading", { name: "Movimientos" }),
  });
  await expect(
    movements.getByText("Bono por reseña publicada")
  ).toHaveCount(1);
  await expect(
    movements.getByText("Reseña de Impresora Epson EcoTank L3250")
  ).toHaveCount(1);
});
