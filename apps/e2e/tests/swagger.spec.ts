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

type ApiDocs = {
  paths: Record<
    string,
    Record<
      string,
      {
        responses?: Record<
          string,
          { content?: Record<string, { schema?: { $ref?: string } }> }
        >;
      }
    >
  >;
  components?: { schemas?: Record<string, unknown> };
};

const methods = ["get", "post", "put", "patch", "delete"];

test("La documentación describe cada respuesta y sus errores", async ({ request }) => {
  const response = await request.get("/v3/api-docs");
  expect(response.ok()).toBeTruthy();
  const docs = (await response.json()) as ApiDocs;

  const failures: string[] = [];
  for (const [path, item] of Object.entries(docs.paths)) {
    for (const method of methods) {
      const operation = item[method];
      if (!operation) continue;
      const responses = operation.responses ?? {};
      const label = `${method.toUpperCase()} ${path}`;
      if (!Object.keys(responses).some((code) => code.startsWith("2"))) {
        failures.push(`${label} sin 2xx`);
      }
      for (const [code, detail] of Object.entries(responses)) {
        if (!code.startsWith("4") && !code.startsWith("5")) continue;
        if (detail.content?.["application/json"]?.schema?.$ref !== "#/components/schemas/ApiError") {
          failures.push(`${label} ${code}`);
        }
      }
    }
  }
  expect(failures).toEqual([]);
  expect(docs.components?.schemas?.ApiError).toBeDefined();

  const created = Object.keys(docs.paths["/api/v1/admin/categories"].post.responses ?? {});
  expect(created).toContain("201");
  expect(created).not.toContain("200");
});
