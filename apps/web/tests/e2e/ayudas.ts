import { existsSync } from "node:fs";
import { join } from "node:path";
import { expect, type Page } from "@playwright/test";

type Construccion = "todas" | "sin-precios" | "incompleta";

/** Responde con una de las construcciones de construir-todas.ts, en vez de la que se publica. */
export async function conConstruccion(page: Page, cual: Construccion) {
  await page.route(/^http:\/\/localhost/, (route) => {
    const { pathname } = new URL(route.request().url());
    const archivo = join(`./.astro/${cual}`, pathname, pathname.endsWith("/") ? "index.html" : "");
    return existsSync(archivo) ? route.fulfill({ path: archivo }) : route.fulfill({ status: 404 });
  });
}

export const conTodasLasSecciones = (page: Page) => conConstruccion(page, "todas");

/** Desplaza de inmediato, sin la animación de `scroll-behavior`. */
export const bajarA = (page: Page, top: number) =>
  page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);

/** Espera a que termine el desplazamiento suave de un enlace. */
export async function asentada(page: Page) {
  let antes = -1;
  await expect
    .poll(async () => {
      const ahora = await dondeVa(page);
      const quieta = ahora > 0 && ahora === antes;
      antes = ahora;
      return quieta;
    })
    .toBe(true);
}

/** Baja y sube un poco, como quien busca el menú: el encabezado se esconde y vuelve. */
export async function buscarMenu(page: Page, donde: number) {
  const encabezado = page.locator(".encabezado");
  await bajarA(page, donde + 100);
  // Si ya estaba escondido no hay qué esperar, y bajar y subir en el mismo cuadro sería solo bajar.
  await page.waitForTimeout(100);
  await expect(encabezado).toHaveAttribute("data-oculto");
  await bajarA(page, donde);
  await expect(encabezado).not.toHaveAttribute("data-oculto");
}

export const dondeVa = (page: Page) => page.evaluate(() => scrollY);

/** Desliza un dedo de verdad, con el navegador decidiendo de quién es el gesto. Solo en Chromium. */
export async function deslizar(
  page: Page,
  [x, y]: [number, number],
  [haciaX, haciaY]: [number, number],
  { suelta = true, pausa = 0 } = {},
) {
  const pantalla = await page.context().newCDPSession(page);
  const enviar = (type: "touchStart" | "touchMove" | "touchEnd", parte = 0) =>
    pantalla.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: type === "touchEnd" ? [] : [{ x: x + haciaX * parte, y: y + haciaY * parte }],
    });
  await enviar("touchStart");
  for (let i = 1; i <= 12; i++) {
    await enviar("touchMove", i / 12);
    await page.waitForTimeout(16);
  }
  // Quieto antes de soltar: sin impulso, solo cuenta la distancia.
  for (let i = 0; i < pausa; i++) {
    await page.waitForTimeout(30);
    await enviar("touchMove", 1 + i * 0.001);
  }
  const soltar = () => enviar("touchEnd");
  if (suelta) await soltar();
  return soltar;
}
