import { expect, test } from "@playwright/test";

test("Swagger abre desde el front y ejecuta una consulta", async ({ page }) => {
  await page.goto("/swagger-ui/index.html");
  await expect(page.locator(".info .title")).toContainText("TecnoLink API");

  const operation = page
    .locator(".opblock")
    .filter({
      has: page.locator(".opblock-summary-path[data-path='/api/v1/categories']"),
    })
    .filter({ has: page.locator(".opblock-summary-method", { hasText: "GET" }) });
  await operation.locator(".opblock-summary-control").click();
  await operation.getByRole("button", { name: "Try it out" }).click();
  await operation.getByRole("button", { name: "Execute" }).click();

  await expect(
    operation.locator(".live-responses-table tbody .response-col_status").first()
  ).toHaveText("200");
});
