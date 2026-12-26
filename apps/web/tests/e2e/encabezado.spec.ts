import { expect, test } from "@playwright/test";
import { bajarA, conTodasLasSecciones } from "./ayudas";

const encabezado = ".encabezado";

test("se vuelve vidrio, se esconde al bajar y vuelve al subir", async ({ page }) => {
  await page.goto("/");
  const cabeza = page.locator(encabezado);
  await expect(cabeza).not.toHaveAttribute("data-vidrio");
  await bajarA(page, 900);
  await expect(cabeza).toHaveAttribute("data-vidrio");
  await expect(cabeza).not.toBeInViewport();
  await bajarA(page, 800);
  await expect(cabeza).toBeInViewport({ ratio: 1 });
  await bajarA(page, 0);
  await expect(cabeza).not.toHaveAttribute("data-vidrio");
});

test("no se esconde mientras el teclado está en él", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await bajarA(page, 900);
  await expect(page.locator(encabezado)).toHaveAttribute("data-oculto");
  await expect(page.locator(encabezado)).toBeInViewport({ ratio: 1 });
});

test("en lo publicado, todos los enlaces internos llegan a algo", async ({ page }) => {
  await page.goto("/");
  const rotos = await page
    .locator('a[href*="#"]')
    .evaluateAll((enlaces) =>
      enlaces
        .map((enlace) => (enlace as HTMLAnchorElement).hash)
        .filter((destino) => !document.querySelector(destino)),
    );
  expect(rotos).toEqual([]);
  await expect(page.getByText("Provisional")).toHaveCount(0);
  await expect(page.locator('a[href*="wa.me"]')).toHaveCount(0);
});

test("encabezado, menú y pie muestran las mismas secciones y el correo", async ({ page }) => {
  await conTodasLasSecciones(page);
  await page.goto("/");
  const esperadas = ["Ejemplos", "Servicios", "Proceso", "Nosotros", "Contacto"];
  for (const lugar of [encabezado, ".menu", "#pie"]) {
    expect((await page.locator(`${lugar} nav a`).allTextContents()).map((t) => t.trim())).toEqual(
      esperadas,
    );
  }
  await expect(page.locator('#pie a[href="mailto:andeancode.estudio@gmail.com"]')).toBeVisible();
  await expect(page.locator('#pie a[href="https://wa.me/000"]')).toBeVisible();
});

test("el CSS construido conserva el desenfoque para iPhone antes de iOS 18", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const hojas = await page
    .locator("link[rel=stylesheet]")
    .evaluateAll((enlaces) => enlaces.map((enlace) => (enlace as HTMLLinkElement).href));
  const css = await Promise.all(hojas.map(async (hoja) => (await request.get(hoja)).text()));
  expect(css.join("")).toContain("-webkit-backdrop-filter:blur(14px)");
});
