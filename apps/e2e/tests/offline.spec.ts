import { expect, test, type Page } from "@playwright/test";

import { signInAs, type Role } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

const loadFailed = "No pudimos cargar los datos. Intenta de nuevo.";
const quotesFailed = "No pudimos cargar tus cotizaciones. Intenta de nuevo.";
const connectionFailed =
  "No pudimos conectar con el servidor. Intenta de nuevo.";

const pages: { role: Role; path: string; message: string }[] = [
  {
    role: "client",
    path: "/orders",
    message: "No pudimos cargar tus compras. Intenta de nuevo.",
  },
  { role: "client", path: "/quotes", message: quotesFailed },
  {
    role: "client",
    path: "/points",
    message: "No pudimos cargar tus puntos. Intenta de nuevo.",
  },
  {
    role: "supplier",
    path: "/supplier",
    message: "No pudimos cargar tu panel. Intenta de nuevo.",
  },
  {
    role: "supplier",
    path: "/supplier/listings",
    message: "No pudimos cargar tus publicaciones. Intenta de nuevo.",
  },
  { role: "supplier", path: "/supplier/quotes", message: quotesFailed },
  { role: "admin", path: "/admin", message: loadFailed },
  { role: "admin", path: "/admin/categories", message: loadFailed },
  { role: "admin", path: "/admin/suppliers", message: loadFailed },
];

async function goOffline(page: Page) {
  await page.route("**/api/v1/**", (route) => route.abort());
}

test("sin conexión, cada página de usuario muestra su error", async ({
  page,
}) => {
  for (const role of new Set(pages.map((entry) => entry.role))) {
    await signInAs(page, role);
    await goOffline(page);
    for (const { path, message } of pages.filter(
      (entry) => entry.role === role
    )) {
      await test.step(path, async () => {
        await page.goto(path);
        await expect(page.getByRole("main").getByRole("alert")).toHaveText(
          message
        );
      });
    }
    await page.unrouteAll();
  }
});

test("sin conexión, el login lo dice", async ({ page }) => {
  await page.goto("/login");
  await goOffline(page);
  await page
    .getByRole("button", { name: "Entrar como cliente demo" })
    .click();
  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    connectionFailed
  );
});

test("sin conexión, el checkout no pierde el carrito", async ({ page }) => {
  await signInAs(page, "client");
  await page.goto("/products/lenovo-ideapad-3");
  await page.getByRole("button", { name: "Agregar al carrito" }).click();
  await expect(
    page.getByRole("button", { name: "Agregado al carrito" })
  ).toBeVisible();

  await page.goto("/checkout");
  const main = page.getByRole("main");
  await expect(main.getByLabel("Nombre completo")).toHaveValue("Demo Cliente");
  await expect(main.getByLabel("Correo electrónico")).toHaveValue(
    "cliente@tecnolink.pe"
  );
  await main.getByLabel("Teléfono").fill("999111222");
  await main.getByLabel("Distrito").fill("Miraflores");
  await main.getByLabel("Dirección").fill("Av. Larco 123");
  await goOffline(page);
  await main.getByText("Pago contra entrega").click();
  await main.getByRole("button", { name: "Confirmar compra" }).click();
  await expect(main.getByRole("alert")).toHaveText(connectionFailed);

  await page.unrouteAll();
  await page.goto("/cart");
  await expect(main.getByText("Laptop Lenovo IdeaPad 3 15")).toBeVisible();
});
