import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

function supplierRow(page: Page, name: string) {
  return page
    .getByRole("main")
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name, exact: true }) });
}

async function openReview(page: Page, name: string) {
  await signInAs(page, "admin");
  await page.goto("/admin/suppliers");
  await supplierRow(page, name)
    .getByRole("button", { name: "Revisar" })
    .click();
  return page.getByRole("dialog", { name: `Revisar a ${name}` });
}

test("la lista muestra los proveedores del seed con su estado", async ({
  page,
}) => {
  await signInAs(page, "admin");
  await page.goto("/admin/suppliers");

  const suppliers = [
    { name: "Importaciones TechPerú", status: "Verificado" },
    { name: "CompuZone", status: "Verificado" },
    { name: "Redes Andinas", status: "Verificado" },
    { name: "Digital Store Perú", status: "Por revisar" },
    { name: "Soporte Lima", status: "Por revisar" },
  ];
  await expect(page.getByRole("main").getByRole("listitem")).toHaveCount(
    suppliers.length
  );
  for (const { name, status } of suppliers) {
    await expect(
      supplierRow(page, name).getByText(status, { exact: true })
    ).toBeVisible();
  }
});

test("verificar un proveedor pide observación y le da el sello", async ({
  page,
}) => {
  const name = "Digital Store Perú";
  const dialog = await openReview(page, name);
  const save = dialog.getByRole("button", { name: "Guardar revisión" });

  await dialog.getByRole("radio", { name: "Verificado" }).click();
  await save.click();
  await expect(dialog.getByRole("alert")).toHaveText(
    "Registra una observación que explique la decisión."
  );

  await dialog
    .getByLabel("Observación")
    .fill("RUC y dirección validados con SUNAT.");
  await save.click();
  await expect(dialog).toBeHidden();
  await expect(
    supplierRow(page, name).getByText("Verificado", { exact: true })
  ).toBeVisible();

  await page.goto("/suppliers/digitalstore");
  await expect(
    page.getByRole("main").getByText("Proveedor verificado", { exact: true })
  ).toBeVisible();
});

test("un proveedor suspendido ve la observación y no puede publicar", async ({
  page,
}) => {
  const name = "Importaciones TechPerú";
  const note = "Reclamos repetidos por demoras en la entrega.";
  const dialog = await openReview(page, name);

  await dialog.getByRole("radio", { name: "Suspendido" }).click();
  await dialog.getByLabel("Observación").fill(note);
  await dialog.getByRole("button", { name: "Guardar revisión" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    supplierRow(page, name).getByText("Suspendido", { exact: true })
  ).toBeVisible();

  await signInAs(page, "supplier");
  await page.goto("/supplier");
  const main = page.getByRole("main");
  await expect(main.getByText("Suspendido", { exact: true })).toBeVisible();
  await expect(main.getByRole("alert")).toContainText(
    `Observación del administrador: ${note}`
  );

  await page.goto("/supplier/listings/new");
  await main.getByRole("radio", { name: "Un equipo" }).click();
  await main
    .getByLabel("Nombre", { exact: true })
    .first()
    .fill("Laptop Dell Inspiron 15");
  await main.getByLabel("Marca").fill("Dell");
  await main.getByRole("combobox", { name: "Categoría" }).click();
  await page.getByRole("option", { name: "Laptops", exact: true }).click();
  await main.getByLabel("Precio (S/)").fill("2799");
  await main.getByLabel("Stock (unidades)").fill("5");
  await main
    .getByLabel("Descripción")
    .fill("Laptop de 15 pulgadas para trabajo de oficina y clases.");
  await main.getByRole("button", { name: "Publicar", exact: true }).click();
  await expect(main.getByRole("alert")).toHaveText(
    "No pudimos guardar la publicación. Revisa los datos; una cuenta suspendida no puede publicar."
  );
});
