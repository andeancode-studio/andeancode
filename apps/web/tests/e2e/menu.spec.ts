import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { conTodasLasSecciones } from "./ayudas";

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

test("se cierra al tocar afuera y con «Cerrar»", async ({ page }) => {
  const abrir = page.getByRole("button", { name: "Menú" });
  const menu = page.getByRole("dialog");
  await abrir.click();
  await page.mouse.click(160, 620);
  await expect(menu).toBeHidden();
  await abrir.click();
  await menu.getByRole("button", { name: "Cerrar" }).click();
  await expect(menu).toBeHidden();
  await expect(abrir).toBeFocused();
});

test("al elegir una sección se cierra y llega a ella", async ({ page }) => {
  await page.getByRole("button", { name: "Menú" }).click();
  await page.getByRole("dialog").getByRole("link", { name: "Nosotros" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: "Somos dos y vivimos aquí" })).toBeInViewport();
  await expect(page.locator(".encabezado")).not.toBeInViewport();
});

test("cabe completo a 320 x 640, crece desde su botón y no tiene errores de axe", async ({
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

test("si la pantalla se ensancha, el menú se cierra", async ({ page }) => {
  await page.getByRole("button", { name: "Menú" }).click();
  await page.setViewportSize({ width: 1280, height: 700 });
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("navigation", { name: "Principal" })).toBeVisible();
});
