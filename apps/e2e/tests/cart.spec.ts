import { expect, test } from "@playwright/test";

import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("el carrito suma, cuenta y se vacía", async ({ page }) => {
  const items = [
    { path: "/products/lenovo-ideapad-3", button: "Agregar al carrito" },
    { path: "/services/cableado-oficina", button: "Contratar ahora" },
  ];
  for (const { path, button } of items) {
    await page.goto(path);
    await page.getByRole("button", { name: button }).click();
    await expect(
      page.getByRole("button", { name: "Agregado al carrito" })
    ).toBeVisible();
  }

  await page.goto("/cart");
  const laptop = page
    .getByRole("listitem")
    .filter({ hasText: "Laptop Lenovo IdeaPad 3 15" });
  const cabling = page
    .getByRole("listitem")
    .filter({ hasText: "Instalación de red cableada para oficina" });
  const subtotal = page.getByText("Subtotal", { exact: true }).locator("+ span");
  const expectCart = async () => {
    await expect(laptop).toBeVisible();
    await expect(laptop.getByText("Laptops", { exact: true })).toBeVisible();
    await expect(cabling).toBeVisible();
    await expect(
      cabling.getByText("Instalación", { exact: true })
    ).toBeVisible();
    await expect(subtotal).toHaveText("S/ 4,248");
  };

  await laptop.getByRole("button", { name: "Agregar una unidad" }).click();
  await expectCart();

  await page.reload();
  await expectCart();

  await page
    .getByRole("button", { name: "Quitar Laptop Lenovo IdeaPad 3 15" })
    .click();
  await page
    .getByRole("button", {
      name: "Quitar Instalación de red cableada para oficina",
    })
    .click();
  await expect(
    page.getByRole("heading", { name: "Tu carrito está vacío" })
  ).toBeVisible();
});
