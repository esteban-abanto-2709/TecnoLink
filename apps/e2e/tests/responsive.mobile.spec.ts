import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

async function expectNoHorizontalScroll(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
  expect
    .soft(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth
      ),
      path
    )
    .toBe(true);
}

async function addLenovoToCart(page: Page) {
  await page.goto("/products/lenovo-ideapad-3");
  await page.getByRole("button", { name: "Agregar al carrito" }).click();
  await expect(
    page.getByRole("button", { name: "Agregado al carrito" })
  ).toBeVisible();
}

test("las pantallas públicas no desbordan en móvil", async ({ page }) => {
  const paths = [
    "/",
    "/search",
    "/search?q=laptop",
    "/products/lenovo-ideapad-3",
    "/services/soporte-domicilio",
    "/suppliers/techperu",
    "/login",
    "/register",
  ];
  for (const path of paths) {
    await expectNoHorizontalScroll(page, path);
  }
  await addLenovoToCart(page);
  await expectNoHorizontalScroll(page, "/cart");
});

test("las pantallas del cliente no desbordan en móvil", async ({ page }) => {
  await signInAs(page, "client");
  await addLenovoToCart(page);
  const paths = [
    "/checkout",
    "/orders",
    "/quotes",
    "/quotes/new?item=lenovo-ideapad-3",
    "/points",
    "/compare",
  ];
  for (const path of paths) {
    await expectNoHorizontalScroll(page, path);
  }
});

test("las pantallas del proveedor no desbordan en móvil", async ({ page }) => {
  await signInAs(page, "supplier");
  const paths = [
    "/supplier",
    "/supplier/listings",
    "/supplier/listings/new",
    "/supplier/listings/hp-pavilion-14",
    "/supplier/quotes",
  ];
  for (const path of paths) {
    await expectNoHorizontalScroll(page, path);
  }
});

test("las pantallas del admin no desbordan en móvil", async ({ page }) => {
  await signInAs(page, "admin");
  const paths = ["/admin", "/admin/categories", "/admin/suppliers"];
  for (const path of paths) {
    await expectNoHorizontalScroll(page, path);
  }
});

test("el buscador del header funciona en móvil", async ({ page }) => {
  await page.goto("/");
  const header = page.getByRole("banner");
  await header
    .getByRole("searchbox", { name: "Buscar equipos y servicios" })
    .fill("lenovo");
  await header.getByRole("button", { name: "Buscar", exact: true }).click();
  await expect(page.getByText("1 resultado", { exact: true })).toBeVisible();
});

test("el menú de usuario se usa en móvil", async ({ page }) => {
  await signInAs(page, "client");
  await page
    .getByRole("banner")
    .getByRole("button", { name: "Demo Cliente" })
    .click();
  await page.getByRole("menuitem", { name: "Mis puntos" }).click();
  await expect(page).toHaveURL("/points");
});
