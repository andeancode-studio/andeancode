import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { asentada, buscarMenu, conTodasLasSecciones, dondeVa } from "./ayudas";

test.use({
  viewport: { width: 320, height: 640 },
  // Con la barra de desplazamiento a la vista, como en un computador de verdad.
  launchOptions: { ignoreDefaultArgs: ["--hide-scrollbars"] },
});

test.beforeEach(async ({ page }) => {
  await conTodasLasSecciones(page);
  await page.goto("/");
});

test("abre con el teclado, el foco entra y vuelve al botón con Escape", async ({ page }) => {
  const boton = page.getByRole("button", { name: "Menú" });
  await boton.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Menú" });
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("button", { name: "Cerrar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(boton).toBeFocused();
});

test("se cierra con «Atrás» y con «Cerrar», y la página queda donde estaba", async ({ page }) => {
  const abrir = page.getByRole("button", { name: "Menú" });
  const menu = page.getByRole("dialog");
  await buscarMenu(page, 1900);
  for (const cerrar of [
    () => page.goBack(),
    () => menu.getByRole("button", { name: "Cerrar" }).click(),
  ]) {
    await abrir.click();
    await expect(menu).toBeVisible();
    await cerrar();
    await expect(menu).toBeHidden();
    await expect(abrir).toBeFocused();
    expect(await dondeVa(page)).toBe(1900);
  }
  // «Cerrar» también quitó su entrada: no quedan «Atrás» de más.
  expect(await page.evaluate(() => history.state)).toBeNull();
});

test("al elegir una sección se cierra y llega a ella", async ({ page }) => {
  const boton = page.getByRole("button", { name: "Menú" });
  await boton.click();
  await page.getByRole("dialog").getByRole("link", { name: "Nosotros" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByText("Si escribo, ¿quién me contesta?")).toBeInViewport();
  await expect(page.locator(".encabezado")).not.toBeInViewport();
  expect(await page.evaluate(() => history.state)).toBeNull();
  // La dirección quedó en `#nosotros`: volver a abrir y cerrar el menú no regresa a la sección.
  await asentada(page);
  const donde = (await dondeVa(page)) + 150;
  await buscarMenu(page, donde);
  await boton.click();
  await page.getByRole("dialog").getByRole("button", { name: "Cerrar" }).click();
  await page.waitForTimeout(400);
  expect(await dondeVa(page)).toBe(donde);
});

test("cabe completo a 320 x 640, «Cerrar» queda donde estaba «Menú» y no tiene errores de axe", async ({
  page,
}) => {
  const boton = (await page.getByRole("button", { name: "Menú" }).boundingBox())!;
  await page.getByRole("button", { name: "Menú" }).click();
  const menu = page.getByRole("dialog");
  const cerrar = (await menu.getByRole("button", { name: "Cerrar" }).boundingBox())!;
  expect(Math.abs(cerrar.x + cerrar.width - (boton.x + boton.width))).toBeLessThanOrEqual(1);
  expect(Math.abs(cerrar.y - boton.y)).toBeLessThanOrEqual(1);
  await expect(menu.getByRole("link", { name: "Escribir por WhatsApp" })).toBeInViewport({
    ratio: 1,
  });
  await page.waitForTimeout(500);
  const { violations } = await new AxeBuilder({ page }).include(".menu").analyze();
  expect(violations).toEqual([]);
});

test("dice qué hay en cada sección, el precio más bajo y en cuál está la persona", async ({
  page,
}) => {
  const proceso = await page
    .locator("#proceso")
    .evaluate((seccion) => seccion.getBoundingClientRect().top + scrollY);
  await buscarMenu(page, Math.round(proceso));
  const abrir = page.getByRole("button", { name: "Menú" });
  await abrir.click();
  const menu = page.getByRole("dialog");
  await expect(menu.getByRole("link", { name: "Páginas y precios" })).toContainText(
    "Desde $1.111.000, según lo que necesite",
  );
  await expect(menu.locator("[aria-current]")).toHaveText(/^\s*Proceso/);
});

test("si la pantalla se ensancha, el menú se cierra", async ({ page }) => {
  await page.getByRole("button", { name: "Menú" }).click();
  await page.setViewportSize({ width: 1280, height: 700 });
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeVisible();
});
