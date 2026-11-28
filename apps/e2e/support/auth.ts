import { expect, type Page } from "@playwright/test";

export type Role = "client" | "supplier" | "admin";

const demoLogins: Record<Role, { button: string; home: string }> = {
  client: { button: "Entrar como cliente demo", home: "/" },
  supplier: { button: "Entrar como proveedor demo", home: "/supplier" },
  admin: { button: "Entrar como admin demo", home: "/admin" },
};

export async function signInAs(page: Page, role: Role) {
  const { button, home } = demoLogins[role];
  await page.goto("/login");
  await page.getByRole("button", { name: button }).click();
  await expect(page).toHaveURL(home);
}
