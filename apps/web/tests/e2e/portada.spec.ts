import { expect, test, type Page } from "@playwright/test";
import { bajarA, conTodasLasSecciones } from "./ayudas";

const quieta = ".portada svg.quieta";
const viva = (page: Page) =>
  expect(page.locator("html")).toHaveAttribute("data-montana", "viva", { timeout: 10_000 });

/** Color del canvas en la cima: dorado si la montaña está terminada. */
const cima = (page: Page) =>
  page.evaluate(() => {
    const lienzo = document.querySelector<HTMLCanvasElement>(".portada canvas")!;
    const caja = document.querySelector(".montana")!.getBoundingClientRect();
    const densidad = lienzo.width / lienzo.clientWidth;
    const x = (caja.left + caja.width * 0.612) * densidad;
    const y = (caja.top + scrollY + 2) * densidad;
    return [...lienzo.getContext("2d")!.getImageData(x, y, 1, 1).data.slice(0, 3)];
  });

/** Anota, en cada cuadro desde el principio, si la montaña quieta se alcanza a ver. */
const vigilar = (page: Page) =>
  page.addInitScript((selector) => {
    const visto: string[] = [];
    Object.assign(window, { visto });
    const mirar = () => {
      const svg = document.querySelector(selector);
      const estado = document.documentElement.dataset["montana"] ?? "sin estado";
      if (svg) visto.push(`${estado}: ${svg.getClientRects().length ? "quieta" : "no"}`);
      requestAnimationFrame(mirar);
    };
    mirar();
  }, quieta);
const cuadros = (page: Page) =>
  page.evaluate(() => [...new Set((window as unknown as { visto: string[] }).visto)]);

test("la montaña quieta nunca parpadea, ni con el celular y la red lentos", async ({ page }) => {
  await vigilar(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 300,
    downloadThroughput: 60_000,
    uploadThroughput: 60_000,
  });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await viva(page);
  expect((await cuadros(page)).filter((cuadro) => cuadro.endsWith("quieta"))).toEqual([]);
  // Antes de que llegue la portada ya se ve noche, no un destello claro.
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(15, 33, 25)");
});

test("si el canvas no carga, aparece la montaña quieta y no queda un vacío al bajar", async ({
  page,
}) => {
  // El programa de la portada va en un archivo o dentro del HTML: sin contexto 2D fallan los dos.
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.locator(quieta)).toBeVisible();
  await expect(page.locator(".portada")).not.toHaveAttribute("data-retiene");
});

test("si el programa no llega, la montaña quieta aparece sola", async ({ page }) => {
  await page.route("**/*.js", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(quieta)).toBeHidden();
  await expect(page.locator(quieta)).toBeVisible({ timeout: 6000 });
  await expect(page.locator(".portada")).not.toHaveAttribute("data-retiene");
});

test("los botones responden mientras la entrada sigue", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Ver ejemplos" }).click();
  await expect(page).toHaveURL(/#ejemplos$/);
});

test("al volver con «Atrás» no se repite la entrada y la página queda donde estaba", async ({
  page,
}) => {
  await page.goto("/");
  await viva(page);
  await bajarA(page, 300);
  await page.goto("/no-existe/");
  await vigilar(page);
  await page.goBack({ waitUntil: "commit" });
  await viva(page);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(300);
  expect((await cuadros(page)).filter((cuadro) => cuadro.startsWith("entra"))).toEqual([]);
  await bajarA(page, 0);
  await expect.poll(() => cima(page)).toEqual([217, 165, 74]);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
});

test("retiene 0,85 alturas como máximo, y nada con el celular acostado", async ({ page }) => {
  await page.goto("/");
  await viva(page);
  const retenida = () =>
    page.evaluate(
      () => document.querySelector<HTMLElement>(".portada")!.offsetHeight / innerHeight - 1,
    );
  expect(await retenida()).toBeGreaterThan(0.8);
  expect(await retenida()).toBeLessThanOrEqual(0.851);
  // También si se gira a mitad de camino.
  await bajarA(page, 200);
  await page.setViewportSize({ width: 780, height: 360 });
  await expect(page.locator(".portada")).not.toHaveAttribute("data-retiene");
});

test("con WhatsApp, un celular pequeño también descubre las páginas", async ({ page }) => {
  await conTodasLasSecciones(page);
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 640 });
    await page.goto("/");
    await viva(page);
    await expect(page.locator(".portada")).toHaveAttribute("data-retiene");
    // A mitad de camino la montaña ya creció sobre los botones: no pueden seguir a la vista.
    await bajarA(page, 640 * 0.85 * 0.5);
    await expect(page.locator(".texto")).toHaveCSS("opacity", "0");
    await expect(page.locator(".muro")).toBeVisible();
  }
});

test("si el celular no alcanza al bajar, baja la nitidez", async ({ page }) => {
  await page.goto("/");
  await expect.poll(() => cima(page), { timeout: 15_000 }).toEqual([217, 165, 74]);
  const lienzo = page.locator(".portada canvas");
  const nitido = await lienzo.evaluate((c: HTMLCanvasElement) => c.width);
  await page.evaluate(async () => {
    // Un celular lento: cada cuadro cuesta 45 ms más.
    for (let y = 0; y <= 400; y += 20) {
      scrollTo({ top: y, behavior: "instant" });
      const hasta = performance.now() + 45;
      while (performance.now() < hasta);
      await new Promise(requestAnimationFrame);
    }
  });
  expect(await lienzo.evaluate((c: HTMLCanvasElement) => c.width)).toBeLessThan(nitido);
});

test("si se pide movimiento reducido a mitad de camino, queda solo la montaña quieta", async ({
  page,
}) => {
  await page.goto("/");
  await viva(page);
  await bajarA(page, 250);
  await expect(page.locator(".muro")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(quieta)).toBeVisible();
  await expect(page.locator(".portada canvas")).toBeHidden();
  await expect(page.locator(".muro")).toBeHidden();
  await expect(page.locator(".texto")).toHaveCSS("opacity", "1");
});

test("en reposo no dibuja, y el mouse la despierta", async ({ page }) => {
  await page.addInitScript(() => {
    const pedir = window.requestAnimationFrame.bind(window);
    Object.assign(window, { pedidos: 0 });
    window.requestAnimationFrame = (paso) => {
      (window as unknown as { pedidos: number }).pedidos++;
      return pedir(paso);
    };
  });
  const pedidos = () => page.evaluate(() => (window as unknown as { pedidos: number }).pedidos);
  await page.goto("/");
  await expect
    .poll(
      async () => {
        const antes = await pedidos();
        await page.waitForTimeout(300);
        return (await pedidos()) - antes;
      },
      { timeout: 15_000 },
    )
    .toBe(0);
  const antes = await pedidos();
  await page
    .locator(".portada")
    .dispatchEvent("pointermove", { clientX: 200, clientY: 500, pointerType: "mouse" });
  await expect.poll(pedidos).toBeGreaterThan(antes);
});

test("el texto se lee sobre la luz: contraste AA medido en los píxeles", async ({ page }) => {
  for (const [width, height] of [
    [360, 780],
    [1366, 768],
    [2560, 1440],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await viva(page);
    await expect.poll(() => cima(page), { timeout: 15_000 }).toEqual([217, 165, 74]);
    await page.waitForTimeout(1500);
    const contraste = await page.evaluate(() => {
      const luz = (canales: number[]) =>
        canales
          .map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
          .reduce((suma, c, i) => suma + c * [0.2126, 0.7152, 0.0722][i]!, 0);
      const lienzo = document.querySelector<HTMLCanvasElement>(".portada canvas")!;
      const d = lienzo.width / lienzo.clientWidth;
      const parrafo = document.querySelector(".texto p")!;
      const letra = luz(getComputedStyle(parrafo).color.match(/\d+/g)!.map(Number));
      const rango = document.createRange();
      rango.selectNodeContents(parrafo);
      let fondo = 0;
      for (const { x, y, width, height } of rango.getClientRects()) {
        const { data } = lienzo
          .getContext("2d")!
          .getImageData(x * d, y * d, Math.max(1, width * d), Math.max(1, height * d));
        for (let i = 0; i < data.length; i += 4 * 7)
          fondo = Math.max(fondo, luz([data[i]!, data[i + 1]!, data[i + 2]!]));
      }
      return (letra + 0.05) / (fondo + 0.05);
    });
    expect(contraste, `${width} x ${height}`).toBeGreaterThanOrEqual(4.5);
  }
});

for (const [dia, sale] of [
  ["2027-01-31T23:59:00-05:00", true],
  ["2027-02-01T00:01:00-05:00", false],
] as const) {
  test(`«2027» ${sale ? "sale" : "ya no sale"} el ${dia.slice(0, 10)} y nada cambia de lugar`, async ({
    page,
  }) => {
    await page.clock.setFixedTime(dia);
    await page.goto("/");
    await viva(page);
    await expect(page.locator(".enero")).toBeVisible({ visible: sale });
    await expect(page.getByText("2027, año para estrenar página.")).toHaveCount(1);
    const cajas = () =>
      page.evaluate(() =>
        [".texto", ".montana", ".portada"].map((parte) => {
          const { x, y, width, height } = document.querySelector(parte)!.getBoundingClientRect();
          return [x, y, width, height];
        }),
      );
    const antes = await cajas();
    await page.evaluate(() => document.documentElement.toggleAttribute("data-enero"));
    expect(await cajas()).toEqual(antes);
  });
}

test("«2027» queda entre las dos cumbres, lejos de los botones", async ({ page }) => {
  await page.clock.setFixedTime("2027-01-10T12:00:00-05:00");
  for (const [width, height] of [
    [320, 640],
    [390, 664],
    [1366, 768],
    [2560, 1440],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await viva(page);
    const [año, montana, boton] = await page.evaluate(() =>
      [".enero text", ".montana", ".texto a"].map((parte) => {
        const { left, right, top, bottom } = document.querySelector(parte)!.getBoundingClientRect();
        return { left, right, top, bottom };
      }),
    );
    // Una montaña sin ancho pasa las demás pruebas: aquí no.
    expect(montana!.right - montana!.left, `${width} x ${height}`).toBeGreaterThan(width * 0.25);
    expect(año!.left).toBeGreaterThan(montana!.left);
    expect(año!.right).toBeLessThan(montana!.right);
    const ladoALado = width > height;
    expect(ladoALado ? año!.left - boton!.right : año!.top - boton!.bottom).toBeGreaterThan(0);
  }
});

test("la montaña no toca el texto ni los botones", async ({ page }) => {
  for (const [width, height] of [
    [320, 640],
    [360, 640],
    [390, 844],
    [844, 390],
    [1366, 633],
    [1920, 1080],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await viva(page);
    const libre = await page.evaluate(() => {
      const caja = document.querySelector(".montana")!.getBoundingClientRect();
      const boton = [...document.querySelectorAll(".texto a")].at(-1)!.getBoundingClientRect();
      const ladoALado = matchMedia("(min-width: 48rem) and (orientation: landscape)").matches;
      // Lado a lado, lo que pasa por debajo del texto son los cerros bajos: hasta 0,07 del ancho.
      return ladoALado ? caja.bottom - caja.width * 0.07 - boton.bottom : caja.top - boton.bottom;
    });
    expect(libre, `${width} x ${height}`).toBeGreaterThan(0);
  }
});

for (const [nombre, opciones] of [
  ["sin JavaScript", { javaScriptEnabled: false }],
  ["con movimiento reducido", { reducedMotion: "reduce" }],
] as const) {
  test(`${nombre} se ve la montaña terminada, sin retener la pantalla`, async ({
    browser,
    baseURL,
  }) => {
    const page = await browser.newPage({ ...opciones, baseURL: baseURL! });
    await page.goto("/");
    await expect(page.locator(quieta)).toBeVisible();
    await expect(page.locator(".portada canvas")).toBeHidden();
    const alto = (await page.locator(".portada").boundingBox())!.height;
    expect(alto).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
    await page.close();
  });
}

test("sin JavaScript, «Menú» lleva al pie", async ({ browser, baseURL }) => {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    baseURL: baseURL!,
    viewport: { width: 360, height: 780 },
  });
  await page.goto("/");
  await page.getByRole("banner").getByRole("link", { name: "Menú" }).click();
  await expect(
    page.locator("#pie").getByRole("link", { name: "Páginas y precios" }),
  ).toBeInViewport();
  await page.close();
});
