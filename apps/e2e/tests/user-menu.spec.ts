import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

function openMenu(page: Page, name: string) {
  return page.getByRole("banner").getByRole("button", { name }).click();
}

test("el menú del cliente lleva a sus páginas", async ({ page }) => {
  await signInAs(page, "client");

  const links = [
    { item: "Mis compras", path: "/orders" },
    { item: "Mis cotizaciones", path: "/quotes" },
    { item: "Mis puntos", path: "/points" },
  ];
  for (const { item, path } of links) {
    await openMenu(page, "Demo Cliente");
    await page.getByRole("menuitem", { name: item }).click();
    await expect(page).toHaveURL(path);
    await expect(page.getByRole("menu")).toBeHidden();
  }
});

test("el cambio de rol lleva al inicio de cada rol", async ({ page }) => {
  await signInAs(page, "client");

  const switches = [
    {
      from: "Demo Cliente",
      role: "Proveedor",
      path: "/supplier",
      name: "Importaciones TechPerú",
      item: "Panel del proveedor",
    },
    {
      from: "Importaciones TechPerú",
      role: "Administrador",
      path: "/admin",
      name: "Demo Admin",
      item: "Panel de administración",
    },
  ];
  for (const { from, role, path, name, item } of switches) {
    await test.step(role, async () => {
      await openMenu(page, from);
      await page.getByRole("menuitemradio", { name: role }).click();
      await expect(page).toHaveURL(path);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu")).toBeHidden();
      await openMenu(page, name);
      await expect(page.getByRole("menuitem", { name: item })).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu")).toBeHidden();
    });
  }
});

test("cerrar sesión vuelve a la portada", async ({ page }) => {
  await signInAs(page, "client");
  await page.goto("/orders");
  await openMenu(page, "Demo Cliente");
  await page.getByRole("menuitem", { name: "Cerrar sesión" }).click();

  await expect(page).toHaveURL("/");
  await expect(
    page.getByRole("banner").getByText("Ingresar", { exact: true })
  ).toBeVisible();
});
