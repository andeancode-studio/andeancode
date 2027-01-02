import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("la política de datos se abre desde el pie y no tiene errores de accesibilidad", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#pie")
    .getByRole("link", { name: "Política de tratamiento de datos" })
    .click();
  await expect(page).toHaveURL("/privacidad/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Política de tratamiento de datos",
  );
  for (const titulo of ["Qué datos recogemos", "Sus derechos", "Cómo ejercerlos"]) {
    await expect(page.getByRole("heading", { level: 2, name: titulo })).toBeVisible();
  }
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("sin dominio, nada se indexa (D-037)", async ({ page, request }) => {
  for (const ruta of ["/", "/privacidad/"]) {
    await page.goto(ruta);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
  }
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
});
