import { expect, test, type Page } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

async function submitLogin(page: Page, password: string) {
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill("cliente@tecnolink.pe");
  await page.getByLabel("Contraseña", { exact: true }).fill(password);
  await page
    .getByRole("main")
    .getByRole("button", { name: "Ingresar", exact: true })
    .click();
}

test("una contraseña equivocada muestra el error", async ({ page }) => {
  await submitLogin(page, "incorrecta1");

  await expect(page.getByRole("main").getByRole("alert")).toHaveText(
    "Correo o contraseña incorrectos."
  );
  await expect(page).toHaveURL("/login");
});

test("el login funciona con cookies grandes en el navegador", async ({
  page,
  context,
  baseURL,
}) => {
  await context.addCookies(
    [0, 1, 2].map((i) => ({
      name: `large-cookie-${i}`,
      value: "x".repeat(3500),
      url: baseURL!,
    }))
  );
  await signInAs(page, "client");
});

test("el cliente entra con el formulario y la sesión sobrevive a una recarga", async ({
  page,
}) => {
  await submitLogin(page, "demo1234");
  await expect(page).toHaveURL("/");

  await page.reload();
  const header = page.getByRole("banner");
  await expect(
    header.getByRole("button", { name: "Demo Cliente" })
  ).toBeVisible();
  await expect(header.getByText("Ingresar", { exact: true })).toBeHidden();
});
