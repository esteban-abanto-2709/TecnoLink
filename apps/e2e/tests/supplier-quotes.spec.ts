import { expect, test } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

const requirement = "Tres impresoras para un estudio contable";

test("la bandeja muestra las solicitudes del seed", async ({ page }) => {
  await signInAs(page, "supplier");
  await page.goto("/supplier/quotes");
  const main = page.getByRole("main");

  await expect(main.getByText("Hay 1 pendiente de respuesta.")).toBeVisible();
  const articles = main.getByRole("article");
  await expect(articles).toHaveCount(3);
  await expect(
    articles.filter({
      has: page.getByRole("button", { name: "Responder" }),
    })
  ).toHaveCount(1);
  await expect(articles.getByText("Vencida", { exact: true })).toHaveCount(1);
});

test("el proveedor responde una cotización y el cliente la ve", async ({
  page,
}) => {
  const conditions = "Entrega en 3 días hábiles con factura.";
  await signInAs(page, "supplier");
  await page.goto("/supplier/quotes");
  const main = page.getByRole("main");
  const article = main.getByRole("article").filter({ hasText: requirement });

  await article.getByRole("button", { name: "Responder" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Subtotal sin IGV (S/)").fill("0");
  await dialog.getByRole("button", { name: "Enviar respuesta" }).click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "El subtotal tiene que ser mayor a cero."
  );

  await dialog.getByLabel("Subtotal sin IGV (S/)").fill("2000");
  await dialog.getByLabel("Condiciones").fill("Corta");
  await dialog.getByRole("button", { name: "Enviar respuesta" }).click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Detalla las condiciones: plazo de entrega, garantía, envío."
  );

  await dialog.getByLabel("Condiciones").fill(conditions);
  await expect(dialog.getByLabel("Vigencia (días)")).toHaveValue("15");
  await expect(dialog).toContainText("IGV (18 %): S/ 360");
  await expect(dialog).toContainText("Total: S/ 2,360");
  await dialog.getByRole("button", { name: "Enviar respuesta" }).click();

  await expect(dialog).toBeHidden();
  await expect(article.getByText("Respondida", { exact: true })).toBeVisible();
  await expect(
    main.getByText("No hay ninguna pendiente de respuesta.")
  ).toBeVisible();

  await signInAs(page, "client");
  await page.goto("/quotes");
  const answer = page.getByRole("article").filter({ hasText: requirement });
  await expect(answer).toContainText("S/ 2,360");
  await expect(answer).toContainText(conditions);
});
