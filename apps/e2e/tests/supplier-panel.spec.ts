import { expect, test } from "@playwright/test";

import { signInAs } from "../support/auth";
import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("el panel muestra el estado y los totales del seed", async ({ page }) => {
  await signInAs(page, "supplier");
  await page.goto("/supplier");
  const main = page.getByRole("main");

  await expect(main.getByText("Verificado", { exact: true })).toBeVisible();
  const metrics = [
    { label: "Publicaciones activas", value: "4" },
    { label: "Cotizaciones por responder", value: "1" },
    { label: "Cotizaciones respondidas", value: "0" },
  ];
  for (const { label, value } of metrics) {
    await expect(
      main.getByText(label, { exact: true }).locator("..").locator("p").first()
    ).toHaveText(value);
  }
});
