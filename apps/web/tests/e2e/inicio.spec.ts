import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const principal = ".portada [data-magnetico]";

/** Cuánto está corrido el botón hacia la derecha, en píxeles. */
const corrido = (page: Page) =>
  page
    .locator(`${principal} .cuerpo`)
    .evaluate((cuerpo) => new DOMMatrix(getComputedStyle(cuerpo).transform).m41);

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("muestra la marca y lleva a los precios con el teclado", async ({ page }) => {
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("banner").getByRole("link", { name: "AndeanCode" })).toBeFocused();
  // Después de los enlaces del encabezado sigue el botón.
  const enlaces = await page
    .locator(".encabezado")
    .locator("nav a:visible, button:visible")
    .count();
  for (let i = 0; i <= enlaces; i++) await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Ver páginas y precios" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "¿Para qué quiere su página?" })).toBeInViewport();
});

for (const modo of ["light", "dark"] as const) {
  test(`no tiene errores de accesibilidad ni desborda a lo ancho (${modo})`, async ({ page }) => {
    // Sin movimiento, para no medir un color a mitad de su cambio.
    await page.emulateMedia({ colorScheme: modo, reducedMotion: "reduce" });
    const papel = modo === "light" ? "rgb(242, 245, 240)" : "rgb(14, 29, 22)";
    await expect(page.locator("body")).toHaveCSS("background-color", papel);
    // La montaña es adorno. Con ella detrás, axe no sabe medir: ese contraste lo mide portada.spec.ts.
    // Tampoco con el encabezado fijo: axe desplaza la página y lo mide sobre lo que quede debajo.
    // En los ejemplos se quitan los dibujos y las fotos: los rótulos quedan sobre el fondo claro, que es
    // donde menos se leen.
    await page.addStyleTag({
      content: `svg, canvas, .marca, .barra { display: none !important }
        .cuadro img { visibility: hidden !important }
        .encabezado { position: absolute !important; background-image: none !important }
        .subrayado { background-image: none !important }
        /* Las pantallas de cada tipo son un dibujo. Lo escogido en la lista lleva su fondo en otra capa. */
        .miniatura, .aparato, .filas::before { display: none !important }
        .tipo { transition: none !important }
        .tipo[aria-current] { background: rgb(15, 33, 25) !important }
        #proceso .cabeza { z-index: 1; position: relative }
        #proceso .nodo, #proceso button { display: none !important }
        /* En el celular el proceso va sobre un degradado: se mide contra su parte más clara. */
        @media (max-width: 59.99rem) {
          #proceso { background: color-mix(in srgb, #466e54 72%, #0f2119) !important }
        }`,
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
      .map(({ origin, pathname }) => ({
        propia: origin === location.origin,
        geologica: pathname.includes("geologica"),
      })),
  );
  // Las demás son las letras de los ejemplos, que también viven en el sitio.
  expect(letras.every(({ propia }) => propia)).toBe(true);
  expect(letras.filter(({ geologica }) => geologica)).toHaveLength(1);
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
  await page.getByRole("link", { name: "Ver páginas y precios" }).click();
  await expect(page).toHaveURL(/#servicios$/);
  await page.close();
});
