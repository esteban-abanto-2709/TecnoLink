import { expect, test } from "@playwright/test";

import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

test("ningún link del pie de página está roto", async ({ page }) => {
  await page.goto("/");
  const links = page.locator("footer").getByRole("link");
  await expect(links.first()).toBeVisible();
  const hrefs = await links.evaluateAll((anchors) =>
    anchors.map((anchor) => anchor.getAttribute("href") ?? "")
  );
  const internal = [...new Set(hrefs.filter((href) => href.startsWith("/")))];
  expect(internal.length).toBeGreaterThan(0);

  for (const href of internal) {
    const response = await page.request.get(href);
    expect.soft(response.status(), href).toBeLessThan(400);
  }
});
