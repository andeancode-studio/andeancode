import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("una dirección que no existe muestra la 404 y lleva al inicio", async ({ page }) => {
  const respuesta = await page.goto("/no-existe/");
  expect(respuesta?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Esta página no existe");
  await expect(page.locator("canvas")).toHaveCount(0);
  await page.addStyleTag({ content: ".montana { display: none }" });
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("link", { name: "Ir al inicio" }).click();
  await expect(page).toHaveURL("/");
});

test("desde la 404, el pie lleva a las secciones del inicio", async ({ page }) => {
  await page.goto("/no-existe/");
  await page.locator("#pie").getByRole("link", { name: "Servicios" }).click();
  await expect(page).toHaveURL("/#servicios");
  await expect(
    page.getByRole("heading", { name: "Lo que su página puede hacer por usted" }),
  ).toBeInViewport();
});
