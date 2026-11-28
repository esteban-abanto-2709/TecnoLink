import { expect, test, type Page } from "@playwright/test";

import { resetDatabase } from "../support/db";

test.beforeAll(resetDatabase);

async function fillFields(page: Page, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) {
    await page.getByLabel(label, { exact: true }).fill(value);
  }
}

const client = {
  Nombres: "Lucía",
  Apellidos: "Ramos",
  "Correo electrónico": "nueva.cliente@correo.pe",
  Contraseña: "clave1234",
  "Repetir contraseña": "clave1234",
};

test("un cliente nuevo se registra y queda con sesión", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("radio", { name: "Cliente" }).click();
  await fillFields(page, client);
  await page.getByRole("checkbox").click();
  await page.getByRole("main").getByRole("button", { name: "Crear cuenta" }).click();

  await expect(page).toHaveURL("/");
  const header = page.getByRole("banner");
  await expect(header.getByRole("button", { name: "Lucía" })).toBeVisible();
  await expect(header.getByText("Ingresar", { exact: true })).toBeHidden();
});

test("el formulario no se envía con campos vacíos", async ({ page }) => {
  await page.goto("/register");
  await page
    .getByRole("main")
    .getByRole("button", { name: "Crear cuenta" })
    .click();

  await expect(page).toHaveURL("/register");
  expect(
    await page
      .getByLabel("Nombres", { exact: true })
      .evaluate((input: HTMLInputElement) => input.validity.valueMissing)
  ).toBe(true);
});

test("el registro valida contraseñas, términos y correo repetido", async ({
  page,
}) => {
  await page.goto("/register");
  const submit = page
    .getByRole("main")
    .getByRole("button", { name: "Crear cuenta" });
  const alert = page.getByRole("main").getByRole("alert");

  await test.step("contraseñas distintas", async () => {
    await fillFields(page, { ...client, "Repetir contraseña": "otra12345" });
    await submit.click();
    await expect(alert).toHaveText("Las contraseñas no coinciden.");
  });

  await test.step("sin aceptar los términos", async () => {
    await fillFields(page, client);
    await submit.click();
    await expect(alert).toHaveText(
      "Debes aceptar los términos para crear la cuenta."
    );
  });

  await test.step("correo repetido", async () => {
    await fillFields(page, {
      "Correo electrónico": "cliente@tecnolink.pe",
    });
    await page.getByRole("checkbox").click();
    await submit.click();
    await expect(alert).toHaveText("Ese correo o RUC ya está registrado.");
  });
});

test("un proveedor nuevo se registra y queda por revisar", async ({ page }) => {
  await page.goto("/register");
  await page.getByRole("radio", { name: "Proveedor" }).click();
  const description = "Venta y reparación de laptops en San Miguel desde 2015.";
  await fillFields(page, {
    "Razón social o nombre comercial": "Tecno Sur",
    RUC: "20612345678",
    Distrito: "San Miguel",
    "Teléfono de contacto": "987654321",
    "Nombres del contacto": "Mario",
    "Apellidos del contacto": "Salas",
    "Correo electrónico": "nuevo.proveedor@correo.pe",
    Contraseña: "clave1234",
    "Repetir contraseña": "clave1234",
    "Descripción del negocio": description,
  });
  await page.getByRole("checkbox").click();
  const submit = page.getByRole("button", { name: "Registrar mi negocio" });
  const alert = page.getByRole("main").getByRole("alert");

  await test.step("RUC incompleto", async () => {
    await fillFields(page, { RUC: "12345" });
    await submit.click();
    await expect(alert).toHaveText(
      "El RUC debe tener 11 dígitos y empezar en 10, 15, 17 o 20."
    );
  });

  await test.step("descripción corta", async () => {
    await fillFields(page, {
      RUC: "20612345678",
      "Descripción del negocio": "Corta",
    });
    await submit.click();
    await expect(alert).toHaveText(
      "Describe tu negocio en al menos 30 caracteres: es lo que el cliente lee en tu perfil."
    );
  });

  await test.step("RUC repetido", async () => {
    await fillFields(page, {
      RUC: "20553417802",
      "Descripción del negocio": description,
    });
    await submit.click();
    await expect(alert).toHaveText("Ese correo o RUC ya está registrado.");
  });

  await fillFields(page, { RUC: "20612345678" });
  await submit.click();
  await expect(page).toHaveURL("/supplier");
  await expect(
    page.getByRole("main").getByText("Por revisar")
  ).toBeVisible();
});
