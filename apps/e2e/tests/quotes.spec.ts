import { expect, test } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("mis cotizaciones muestra las del seed con sus respuestas", async ({
  page,
}) => {
  await signInAs(page, "client");
  await page.goto("/quotes");

  const articles = page.getByRole("article");
  await expect(articles).toHaveCount(4);
  const answered = articles.filter({
    has: page.getByRole("heading", { name: "Respuesta del proveedor" }),
  });
  await expect(answered).toHaveCount(2);
  for (const article of await answered.all()) {
    for (const term of ["Subtotal", "IGV (18 %)", "Total"]) {
      await expect(article.getByText(term, { exact: true })).toBeVisible();
    }
  }
});

test("el cliente pide una cotización nueva", async ({ page }) => {
  await signInAs(page, "client");
  await page.goto("/products/hp-pavilion-14");
  const main = page.getByRole("main");
  await main.getByRole("button", { name: "Solicitar cotización" }).click();
  await expect(page).toHaveURL(/\/quotes\/new\?item=hp-pavilion-14/);

  await main.getByLabel("Cantidad").fill("3");
  await main.getByLabel("Requerimiento").fill("Corto");
  await main.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(main.getByRole("alert")).toHaveText(
    "Describe tu requerimiento con un poco más de detalle para que el proveedor pueda cotizar."
  );

  await main
    .getByLabel("Requerimiento")
    .fill(
      "Tres laptops para el área de diseño, con factura y entrega en Surco."
    );
  await main.getByRole("button", { name: "Enviar solicitud" }).click();
  await expect(
    main.getByRole("heading", { name: "Solicitud enviada" })
  ).toBeVisible();

  await main.getByRole("button", { name: "Ver mis cotizaciones" }).click();
  const articles = page.getByRole("article");
  await expect(articles).toHaveCount(5);
  const newest = articles.first();
  await expect(newest).toContainText("Laptop HP Pavilion 14");
  await expect(newest).toContainText("Cantidad: 3");
  await expect(newest.getByText("Enviada", { exact: true })).toBeVisible();
  await expect(newest).toContainText("El proveedor todavía no responde.");
});
