import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

const guards = [
  { path: "/checkout", as: "cliente", action: "completar tu compra" },
  { path: "/orders", as: "cliente", action: "ver tus compras" },
  { path: "/quotes", as: "cliente", action: "ver tus cotizaciones" },
  {
    path: "/quotes/new?item=lenovo-ideapad-3",
    as: "cliente",
    action: "solicitar una cotización",
  },
  { path: "/points", as: "cliente", action: "ver tus puntos" },
  { path: "/supplier", as: "proveedor", action: "ver tu panel" },
  {
    path: "/supplier/listings",
    as: "proveedor",
    action: "ver tus publicaciones",
  },
  { path: "/supplier/listings/new", as: "proveedor", action: "publicar" },
  {
    path: "/supplier/listings/lenovo-ideapad-3",
    as: "proveedor",
    action: "editar tus publicaciones",
  },
  {
    path: "/supplier/quotes",
    as: "proveedor",
    action: "ver tu bandeja de cotizaciones",
  },
  {
    path: "/admin",
    as: "administrador",
    action: "ver el panel de administración",
  },
  {
    path: "/admin/categories",
    as: "administrador",
    action: "gestionar las categorías",
  },
  {
    path: "/admin/suppliers",
    as: "administrador",
    action: "revisar a los proveedores",
  },
];

async function expectNotice(page: Page, path: string) {
  const { as, action } = guards.find((guard) => guard.path === path)!;
  await page.goto(path);
  await expect(
    page.getByText(`Inicia sesión como ${as} para ${action}.`)
  ).toBeVisible();
}

test("sin sesión, cada ruta privada pide iniciar sesión", async ({ page }) => {
  for (const { path } of guards) {
    await test.step(path, async () => {
      if (path === "/checkout") {
        await page.goto("/products/lenovo-ideapad-3");
        await page
          .getByRole("button", { name: "Agregar al carrito" })
          .click();
        await expect(
          page.getByRole("button", { name: "Agregado al carrito" })
        ).toBeVisible();
      }
      await expectNotice(page, path);
    });
  }
});

test("con el rol equivocado, la ruta pide el rol correcto", async ({
  page,
}) => {
  await signInAs(page, "client");
  await expectNotice(page, "/supplier");
  await expectNotice(page, "/admin");

  await signInAs(page, "supplier");
  await expectNotice(page, "/orders");
});
