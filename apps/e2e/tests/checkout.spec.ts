import { expect, test } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("mis compras muestra los pedidos del seed, el más nuevo primero", async ({
  page,
}) => {
  await signInAs(page, "client");
  await page.goto("/orders");

  await expect(
    page.getByRole("heading", { level: 2, name: /^Pedido / })
  ).toHaveText(["Pedido TL-2026-0001", "Pedido TL-2026-0002"]);
});

test("el cliente compra el carrito y gana puntos", async ({ page }) => {
  await signInAs(page, "client");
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

  await page.goto("/checkout");
  const main = page.getByRole("main");
  await expect(main.getByLabel("Nombre completo")).toHaveValue("Demo Cliente");
  await expect(main.getByLabel("Correo electrónico")).toHaveValue(
    "cliente@tecnolink.pe"
  );
  await main.getByLabel("Teléfono").fill("999111222");
  await main.getByLabel("Distrito").fill("Miraflores");
  await main.getByLabel("Dirección").fill("Av. Larco 123");
  await main.getByText("Pago contra entrega").click();
  await main.getByRole("button", { name: "Confirmar compra" }).click();

  await expect(
    main.getByRole("heading", { name: "Compra registrada" })
  ).toBeVisible();
  await expect(main.getByText("TL-2026-0003")).toBeVisible();
  await expect(
    main.getByText("Total", { exact: true }).locator("+ span")
  ).toHaveText("S/ 2,349");
  await expect(
    main.getByText("Forma de pago: Pago contra entrega")
  ).toBeVisible();

  await main.getByRole("button", { name: "Ver mis compras" }).click();
  await expect(page).toHaveURL("/orders");
  const headings = page.getByRole("heading", { level: 2, name: /^Pedido / });
  await expect(headings.first()).toHaveText("Pedido TL-2026-0003");
  await expect(
    page.getByRole("article").filter({
      has: page.getByRole("heading", { name: "Pedido TL-2026-0003" }),
    })
  ).toContainText("234 puntos ganados");

  await page.goto("/cart");
  await expect(
    page.getByRole("heading", { name: "Tu carrito está vacío" })
  ).toBeVisible();

  await page.goto("/points");
  await expect(page.getByText("Saldo disponible").locator("+ p")).toHaveText(
    "425"
  );
});

test("la compra se rechaza si no alcanza el stock", async ({ page }) => {
  await signInAs(page, "client");
  await page.goto("/products/lenovo-ideapad-3");
  await page.getByRole("button", { name: "Agregar al carrito" }).click();
  await expect(
    page.getByRole("button", { name: "Agregado al carrito" })
  ).toBeVisible();

  await page.goto("/cart");
  const main = page.getByRole("main");
  const addUnit = main.getByRole("button", { name: "Agregar una unidad" });
  for (let quantity = 1; quantity < 11; quantity++) {
    await addUnit.click();
  }
  await expect(main.getByText("11", { exact: true })).toBeVisible();

  await page.goto("/checkout");
  await main.getByLabel("Teléfono").fill("999111222");
  await main.getByLabel("Distrito").fill("Miraflores");
  await main.getByLabel("Dirección").fill("Av. Larco 123");
  await main.getByRole("button", { name: "Confirmar compra" }).click();
  await expect(main.getByRole("alert")).toHaveText(
    "Uno de los equipos no tiene stock suficiente. Revisa las cantidades del carrito."
  );

  await page.goto("/orders");
  await expect(
    page.getByRole("heading", { level: 2, name: /^Pedido / })
  ).toHaveText([
    "Pedido TL-2026-0003",
    "Pedido TL-2026-0001",
    "Pedido TL-2026-0002",
  ]);
  await expect(page.getByText("TL-2026-0004")).toBeHidden();
});
