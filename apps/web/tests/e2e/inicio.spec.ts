import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const principal = "[data-magnetico]";

/** Cuánto está corrido el botón hacia la derecha, en píxeles. */
const corrido = (page: Page) =>
  page
    .locator(`${principal} .cuerpo`)
    .evaluate((cuerpo) => new DOMMatrix(getComputedStyle(cuerpo).transform).m41);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("muestra la marca y lleva a los servicios con el teclado", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("banner").getByRole("link", { name: "AndeanCode" })).toBeFocused();
  await page.keyboard.press("Tab");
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
    // La montaña es adorno. Con ella detrás, axe no sabe medir: ese contraste lo mide portada.spec.ts.
    // Tampoco con el encabezado fijo: axe desplaza la página y lo mide sobre lo que quede debajo.
    await page.addStyleTag({
      content:
        "svg, canvas { display: none !important } .encabezado { position: absolute !important }",
    });
    const { violations, incomplete } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
    expect(incomplete.filter(({ id }) => id === "color-contrast")).toEqual([]);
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

test("el botón principal se corre hacia el cursor y vuelve a su sitio", async ({ page }) => {
  const caja = (await page.locator(principal).boundingBox())!;
  const alto = caja.y + caja.height / 2;
  await page.mouse.move(caja.x + caja.width - 2, alto);
  await expect.poll(() => corrido(page)).toBeGreaterThan(4);
  await page.mouse.move(caja.x + 2, alto);
  await expect.poll(() => corrido(page)).toBeLessThan(-4);
  await page.mouse.move(0, 0);
  await expect.poll(() => corrido(page)).toBe(0);
});

for (const final of ["pointerup", "pointercancel"]) {
  test(`el botón sigue al dedo y vuelve con ${final}`, async ({ page }) => {
    const boton = page.locator(principal);
    const { x, y, width } = (await boton.boundingBox())!;
    const dedo = { pointerType: "touch", buttons: 1, bubbles: true, clientY: y + 20 };
    await boton.dispatchEvent("pointerdown", { ...dedo, clientX: x });
    await expect.poll(() => corrido(page)).toBeLessThan(-6);
    await boton.dispatchEvent("pointermove", { ...dedo, clientX: x + width });
    await expect.poll(() => corrido(page)).toBeGreaterThan(6);
    await boton.dispatchEvent(final, { ...dedo, buttons: 0 });
    await expect.poll(() => corrido(page)).toBe(0);
  });
}

test("con movimiento reducido el botón se queda quieto", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const caja = (await page.locator(principal).boundingBox())!;
  await page.mouse.move(caja.x + caja.width - 2, caja.y + 20);
  await expect(page.locator(principal)).not.toHaveAttribute("data-iman");
  expect(await corrido(page)).toBe(0);
});

test("sin JavaScript el botón también lleva a su enlace", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: baseURL! });
  await page.goto("/");
  await page.getByRole("link", { name: "Ver servicios" }).click();
  await expect(page).toHaveURL(/#servicios$/);
  await page.close();
});
