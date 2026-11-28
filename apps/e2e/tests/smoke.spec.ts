import { expect, test } from "@playwright/test";

import { signInAs, type Role } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("la portada carga el catálogo", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Explora por categoría" })
  ).toBeVisible();
});

test("cada rol demo entra a su inicio", async ({ page }) => {
  const roles: Role[] = ["client", "supplier", "admin"];
  for (const role of roles) {
    await test.step(role, async () => {
      await signInAs(page, role);
      await expect(page.getByRole("banner").getByText("Ingresar", { exact: true })).toBeHidden();
      await page.context().clearCookies();
      await page.evaluate(() => localStorage.clear());
    });
  }
});

test("el cliente demo arranca con el saldo del seed", async ({ page }) => {
  await signInAs(page, "client");
  await page.goto("/points");
  await expect(page.getByText("Saldo disponible").locator("+ p")).toHaveText(
    "191"
  );
});
