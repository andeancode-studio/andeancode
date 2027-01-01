import { expect, test, type Page } from "@playwright/test";

const marcada = (page: Page) =>
  page.locator(".pestanas input:checked").evaluate((opcion) => opcion.id);
const celular = (page: Page, id: string) => page.locator(`.ejemplos .celular[data-ejemplo=${id}]`);

/** Llega a la sección y espera a que los celulares estén quietos. */
async function irAEjemplos(page: Page) {
  await page.goto("/#ejemplos");
  await expect(celular(page, "musgo").locator(".abrir")).toBeInViewport();
  // La página llega con un desplazamiento suave: espera a que termine.
  await expect
    .poll(() =>
      page.evaluate(async () => {
        const antes = scrollY;
        await new Promise((listo) => setTimeout(listo, 150));
        return scrollY - antes;
      }),
    )
    .toBe(0);
}

/** Un punto del celular del lado que el del centro no tapa. */
async function borde(page: Page, id: string, lado: "izquierdo" | "derecho") {
  const { x, y, width, height } = (await celular(page, id).boundingBox())!;
  const ancho = page.viewportSize()!.width;
  const limite = lado === "derecho" ? Math.min(ancho, x + width) - 8 : Math.max(0, x) + 8;
  return { x: limite, y: y + height / 2 };
}

async function arrastrar(page: Page, corrido: number) {
  const { x, y, width } = (await celular(page, "musgo").boundingBox())!;
  const [desde, alto] = [x + width / 2, y + 150];
  await page.mouse.move(desde, alto);
  await page.mouse.down();
  await page.mouse.move(desde + corrido, alto, { steps: 8 });
  await page.mouse.up();
}

test("tocar un celular siempre hace algo: el del lado viene al centro y el del centro abre", async ({
  page,
}) => {
  await page.route("https://**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Demo</h1>" }),
  );
  await irAEjemplos(page);
  const { x, y } = await borde(page, "nacar", "derecho");
  await page.mouse.click(x, y);
  expect(await marcada(page)).toBe("ver-nacar");
  await expect(page).toHaveURL(/#ejemplos$/);
  await expect(page.getByRole("heading", { name: "Nácar, un dentista en Rionegro" })).toBeVisible();

  // Los dos de los lados no se pueden abrir por error, ni con el teclado.
  await expect(page.locator(".ejemplos .abrir:visible")).toHaveCount(1);
  const abrir = page.getByRole("link", { name: "Abrir esta página de Nácar, dentista" });
  const destino = await abrir.getAttribute("href");
  await abrir.click();
  // En la misma pestaña.
  await expect(page).toHaveURL(destino!);
});

test("deslizar a los lados cambia de celular y no abre la demo", async ({ page }) => {
  await irAEjemplos(page);
  await arrastrar(page, -120);
  expect(await marcada(page)).toBe("ver-nacar");
  await expect(page).toHaveURL(/#ejemplos$/);
  await expect(page.locator(".ejemplos .lista")).not.toHaveAttribute("data-arrastrando");
  // Un movimiento corto no alcanza para cambiar.
  await page.waitForTimeout(600);
  await arrastrar(page, -30);
  expect(await marcada(page)).toBe("ver-nacar");
});

test("con el dedo, a los lados cambia y hacia abajo mueve la página", async ({
  page,
  isMobile,
  browserName,
}) => {
  test.skip(!isMobile || browserName !== "chromium", "Solo Chromium simula el dedo completo.");
  await irAEjemplos(page);
  const pantalla = await page.context().newCDPSession(page);
  const { x, y, width } = (await celular(page, "musgo").boundingBox())!;
  const [desdeX, desdeY] = [x + width / 2, y + 260];
  const deslizar = async (haciaX: number, haciaY: number) => {
    const enviar = (type: "touchStart" | "touchMove" | "touchEnd", parte = 0) =>
      pantalla.send("Input.dispatchTouchEvent", {
        type,
        touchPoints:
          type === "touchEnd" ? [] : [{ x: desdeX + haciaX * parte, y: desdeY + haciaY * parte }],
      });
    await enviar("touchStart");
    for (let i = 1; i <= 10; i++) await enviar("touchMove", i / 10);
    await enviar("touchEnd");
  };
  const antes = await page.evaluate(() => scrollY);
  await deslizar(-140, 6);
  await expect.poll(() => marcada(page)).toBe("ver-nacar");
  expect(await page.evaluate(() => scrollY)).toBe(antes);
  await deslizar(4, -200);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(antes + 100);
  expect(await marcada(page)).toBe("ver-nacar");
});

test("con el teclado, las flechas cambian de pestaña y el tabulador llega al botón", async ({
  page,
  browserName,
}) => {
  test.skip(browserName === "webkit", "Safari no lleva el tabulador a los enlaces por defecto.");
  await irAEjemplos(page);
  await page.locator("#ver-musgo").focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  expect(await marcada(page)).toBe("ver-formon");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /^Abrir esta página de Formón/ })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(
    page.getByRole("link", { name: "Qué le resuelve al dueño de Formón" }),
  ).toBeFocused();
});

test("al volver con «Atrás» sigue el mismo celular en el mismo lugar, sin guardar nada", async ({
  page,
}) => {
  await irAEjemplos(page);
  await page.locator(".pestanas label[for=ver-formon]").click();
  const enlace = page.getByRole("link", { name: "Qué le resuelve al dueño de Formón" });
  await enlace.scrollIntoViewIfNeeded();
  await page.waitForTimeout(600);
  const antes = await page.evaluate(() => scrollY);
  await enlace.click();
  await expect(page).toHaveURL(/\/ejemplos\/formon\/$/);
  await expect(page.locator(".ficha .celular")).toHaveCSS("view-transition-name", "celular");
  await page.goBack();
  await expect.poll(() => marcada(page)).toBe("ver-formon");
  await expect.poll(() => page.evaluate(() => Math.round(scrollY))).toBe(Math.round(antes));
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  await expect(celular(page, "formon")).toHaveCSS("view-transition-name", "celular");
});

for (const [width, height] of [
  [390, 844],
  [1366, 768],
] as const) {
  test(`a ${width} x ${height} caben el título, las pestañas, el celular y el botón`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await irAEjemplos(page);
    await expect(page.locator(".ejemplos h2")).toBeInViewport({ ratio: 1 });
    await expect(page.locator(".pestanas")).toBeInViewport({ ratio: 1 });
    await expect(celular(page, "musgo").locator(".abrir > span")).toBeInViewport({ ratio: 1 });
    // La proporción de un celular real.
    const proporcion = await celular(page, "musgo").evaluate(
      (caja) => (caja as HTMLElement).offsetHeight / (caja as HTMLElement).offsetWidth,
    );
    expect(proporcion).toBeCloseTo(2.144, 1);
  });
}

test("sin JavaScript se ven los tres con su enlace, y «La suya» también cambia", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: baseURL! });
  await page.goto("/");
  await expect(page.locator(".ejemplos .abrir:visible")).toHaveCount(3);
  await expect(page.locator(".ejemplos .enlace:visible")).toHaveCount(3);
  await page.locator("label[for=sale-nacar]").click();
  await expect(page.locator(".mundo.nacar")).toBeVisible();
  await expect(page.locator(".mundo.formon")).toBeHidden();
  await page.close();
});

test("en «La suya», las flechas cambian el negocio", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sale-formon").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".mundo.musgo")).toBeVisible();
  await expect(page.getByText("¿Tienen cupo para el puente?")).toBeVisible();
  await expect(page.getByRole("link", { name: "Alejandro Rojas (SajoR)" })).toBeVisible();
});

test("con movimiento reducido nada se anima", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await irAEjemplos(page);
  await page.locator(".pestanas label[for=ver-nacar]").click();
  const activas = await page.evaluate(() =>
    document
      .getAnimations()
      .filter(({ effect }) => (effect as KeyframeEffect).target?.closest(".ejemplos"))
      .map((a) => (a as CSSTransition).transitionProperty),
  );
  expect(activas).toEqual([]);
});

test("después de arrastrar y soltar afuera, Enter abre la demo a la primera", async ({ page }) => {
  await page.route("https://**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<h1>Demo</h1>" }),
  );
  await irAEjemplos(page);
  const { x, y, width } = (await celular(page, "musgo").boundingBox())!;
  await page.mouse.move(x + width / 2, y + 150);
  await page.mouse.down();
  await page.mouse.move(x + width / 2 - 20, 5, { steps: 6 });
  await page.mouse.up();
  await page.getByRole("link", { name: /^Abrir esta página de Musgo/ }).press("Enter");
  await expect(page.getByRole("heading", { name: "Demo" })).toBeVisible();
});

for (const width of [360, 390]) {
  test(`a ${width}, «La suya» no pasa de pantalla y media`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    for (const lugar of ["formon", "musgo", "nacar"]) {
      await page.locator(`label[for=sale-${lugar}]`).click();
      const alto = (await page.locator(".suya").boundingBox())!.height;
      expect(alto / 844).toBeLessThanOrEqual(1.5);
    }
  });
}
