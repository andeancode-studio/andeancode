import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const principal = "[data-magnetico]";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("muestra la marca y lleva a los servicios con el teclado", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ver servicios" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: "Lo que su página puede hacer por usted" }),
  ).toBeInViewport();
});

for (const modo of ["light", "dark"] as const) {
  test(`no tiene errores de accesibilidad ni desborda a lo ancho (${modo})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: modo });
    const papel = modo === "light" ? "rgb(242, 245, 240)" : "rgb(14, 29, 22)";
    await expect(page.locator("body")).toHaveCSS("background-color", papel);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    const sobrante = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(sobrante).toBe(0);
  });
}

test("carga Geologica desde el mismo sitio, una sola vez", async ({ page }) => {
  await page.evaluate(() => document.fonts.ready);
  const letras = await page.evaluate(() =>
    performance
      .getEntriesByType("resource")
      .map(({ name }) => new URL(name))
      .filter(({ pathname }) => pathname.endsWith(".woff2"))
      .map(({ origin }) => origin === location.origin),
  );
  expect(letras).toEqual([true]);
  expect(await page.evaluate(() => document.fonts.check("1rem Geologica"))).toBe(true);
});

test("el botón principal se inclina hacia el cursor y vuelve a su sitio", async ({ page }) => {
  const boton = page.locator(principal);
  const caja = (await boton.boundingBox())!;
  await page.mouse.move(caja.x + caja.width - 2, caja.y + caja.height / 2);
  await expect(boton).toHaveAttribute("data-iman", "mouse");
  await page.mouse.move(0, 0);
  await expect(boton).not.toHaveAttribute("data-iman");
});

test("con el dedo, el botón vuelve si la persona empieza a desplazar", async ({ page }) => {
  const boton = page.locator(principal);
  const toque = { pointerType: "touch", bubbles: true };
  await boton.dispatchEvent("pointerdown", toque);
  await expect(boton).toHaveAttribute("data-iman", "toque");
  await boton.dispatchEvent("pointercancel", toque);
  await expect(boton).not.toHaveAttribute("data-iman");
});

test("con movimiento reducido el botón se queda quieto", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const boton = page.locator(principal);
  await boton.hover();
  await expect(boton).not.toHaveAttribute("data-iman");
  await expect(boton.locator(".cuerpo")).toHaveCSS("transform", "none");
});
