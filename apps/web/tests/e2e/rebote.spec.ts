import { expect, test, type Page } from "@playwright/test";
import { bajarA } from "./ayudas";

// La punta dorada solo depende de cuánto se ha bajado: sube al bajar y baja al subir, sin rebotes.
// Los gestos son lentos a propósito, por eso tienen más tiempo.
test.describe.configure({ timeout: 60_000 });

/** Abre la página, espera a que termine la entrada y anota en cada cuadro el desplazamiento y la punta. */
async function abrir(page: Page) {
  await page.goto("/");
  await expect(page.locator(".muro .columna")).toHaveCount(3, { timeout: 15_000 });
  await page.evaluate(() => {
    const lienzo = document.querySelector<HTMLCanvasElement>(".portada canvas")!;
    const pincel = lienzo.getContext("2d")!;
    const puntas: number[][] = [];
    Object.assign(window, { puntas });
    const mirar = () => {
      const { data, width } = pincel.getImageData(0, 0, lienzo.width, lienzo.height);
      const oro = [217, 165, 74];
      for (let i = 0; i < data.length; i += 4) {
        if (oro.some((tono, canal) => Math.abs(data[i + canal]! - tono) > 4)) continue;
        puntas.push([scrollY, (Math.floor(i / 4 / width) * lienzo.clientWidth) / width]);
        break;
      }
      requestAnimationFrame(mirar);
    };
    mirar();
  });
}

const anotar = (page: Page) =>
  page.evaluate(() => {
    (window as unknown as { puntas: number[][] }).puntas.length = 0;
  });
const leer = (page: Page) =>
  page.evaluate(() => (window as unknown as { puntas: [number, number][] }).puntas);

/** Cuánto retrocede la punta, en píxeles. `sentido`: 1 al bajar la página, -1 al subirla. */
function retroceso(puntas: [number, number][], sentido: number) {
  let extremo = -Infinity;
  let peor = 0;
  for (const [, y] of puntas) {
    const subio = -y * sentido;
    extremo = Math.max(extremo, subio);
    peor = Math.max(peor, extremo - subio);
  }
  return peor;
}

/** Un dedo lento, que después de tomar la página va más rápido. */
async function deslizar(page: Page, sentido: number, lentos: number, rapidos = 0) {
  const cdp = await page.context().newCDPSession(page);
  const tocar = (type: "touchStart" | "touchMove", y: number) =>
    cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [{ x: 220, y }] });
  let y = sentido > 0 ? 600 : 200;
  await tocar("touchStart", y);
  for (let i = 0; i < lentos + rapidos; i++) {
    y -= sentido * (i < lentos ? 1.2 : 4);
    await tocar("touchMove", y);
    await page.waitForTimeout(i < lentos ? 25 : 10);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(400);
}

test.describe("con el dedo", () => {
  test.skip(({ hasTouch }) => !hasTouch, "Solo en pantallas táctiles");

  test("casi quieto, la punta no se mueve", async ({ page }) => {
    await abrir(page);
    const alto = page.viewportSize()!.height * 0.85;
    for (const avance of [0, 0.15, 0.35, 0.55]) {
      for (const sentido of [1, -1]) {
        await bajarA(page, avance * alto);
        await page.waitForTimeout(300);
        await anotar(page);
        await deslizar(page, sentido, 20);
        const puntas = await leer(page);
        const quietas = puntas.filter(([y]) => y === puntas[0]![0]).map(([, punta]) => punta);
        expect(quietas.length).toBeGreaterThan(10);
        const movida = Math.max(...quietas) - Math.min(...quietas);
        expect(movida, `al ${avance * 100} %, sentido ${sentido}`).toBeLessThanOrEqual(1);
      }
    }
  });

  test("al bajar lento desde arriba y al volver a subir, la punta nunca retrocede", async ({
    page,
  }) => {
    await abrir(page);
    for (const sentido of [1, -1]) {
      await anotar(page);
      await deslizar(page, sentido, 25, 90);
      const puntas = await leer(page);
      // Recorre un buen tramo, y al subir llega hasta arriba.
      const [lejos, cerca] = [puntas[0]![0], puntas.at(-1)![0]].sort((a, b) => b - a);
      expect(lejos).toBeGreaterThan(200);
      expect(cerca).toBe(0);
      expect(retroceso(puntas, sentido), `sentido ${sentido}`).toBeLessThanOrEqual(1);
    }
  });

  test("de lado y arriba, las curvas responden", async ({ page }) => {
    await abrir(page);
    await anotar(page);
    const cdp = await page.context().newCDPSession(page);
    for (let x = 100; x <= 220; x += 4) {
      const type = x === 100 ? "touchStart" : "touchMove";
      await cdp.send("Input.dispatchTouchEvent", { type, touchPoints: [{ x, y: 600 }] });
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(500);
    const puntas = await leer(page);
    expect(puntas[0]![1] - puntas.at(-1)![1]).toBeGreaterThan(8);
    expect(puntas.at(-1)![0]).toBe(0);
  });
});

test("con el mouse sobre la punta, la rueda tampoco la hace rebotar", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "Solo con mouse");
  await abrir(page);
  const caja = (await page.locator(".montana").boundingBox())!;
  const x = caja.x + caja.width * 0.612;
  await anotar(page);
  await page.mouse.move(x - 30, 400);
  await page.mouse.move(x, 400);
  await page.waitForTimeout(900);
  const arriba = await leer(page);
  expect(arriba[0]![1] - arriba.at(-1)![1], "arriba responde").toBeGreaterThan(8);
  for (const sentido of [1, -1]) {
    await anotar(page);
    for (let i = 0; i < 25; i++) {
      await page.mouse.wheel(0, sentido * 10);
      await page.waitForTimeout(30);
    }
    await page.waitForTimeout(500);
    const puntas = await leer(page);
    expect(Math.max(...puntas.map(([y]) => y))).toBeGreaterThan(200);
    expect(retroceso(puntas, sentido), `sentido ${sentido}`).toBeLessThanOrEqual(1);
  }
});
