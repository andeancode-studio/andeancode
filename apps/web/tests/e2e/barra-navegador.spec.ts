import { expect, test, type Page } from "@playwright/test";

// Chromium de escritorio no tiene la barra que se esconde. Aquí se imita lo que hace Chrome en Android a
// mitad de un gesto: mueve scrollY para que el contenido no salte, y cambia el alto visible.

test.describe.configure({ timeout: 60_000 });
test.skip(({ hasTouch }) => !hasTouch, "En PC la barra no se esconde");

const BARRA = 57;
const MUEVE = 53;
/** Cuándo se entera la página del alto nuevo, comparado con scrollY. */
const avisos = ["a la vez", "antes", "después", "nunca"] as const;

interface Cuadro {
  y: number;
  avance: number;
  oculto: boolean;
  corrido: string;
}

async function abrir(page: Page) {
  await page.addInitScript(() => {
    const alto = Object.getOwnPropertyDescriptor(VisualViewport.prototype, "height")!.get!;
    Object.assign(window, { escondida: 0 });
    Object.defineProperty(VisualViewport.prototype, "height", {
      get() {
        return (alto.call(this) as number) + (window as unknown as { escondida: number }).escondida;
      },
    });
  });
  await page.goto("/");
  await page.addStyleTag({
    content: `.medida-barra { border-bottom-width: ${BARRA}px !important }`,
  });
  await page.evaluate(() => dispatchEvent(new Event("resize")));
  await expect(page.locator(".muro .columna")).toHaveCount(3, { timeout: 15_000 });
}

/** Mueve la página cuadro por cuadro: `pasos` de 2 px, y la barra a la mitad si se pide. */
const mover = (page: Page, sentido: number, pasos: number, aviso?: (typeof avisos)[number]) =>
  page.evaluate(
    async ({ sentido, pasos, aviso, BARRA, MUEVE }) => {
      const muro = document.querySelector<HTMLElement>(".muro")!;
      const encabezado = document.querySelector(".encabezado")!;
      const cuadros: { y: number; avance: number; oculto: boolean; corrido: string }[] = [];
      const ventana = window as unknown as { escondida: number };
      let y = scrollY;
      const cuadro = async (mueve: number, barra = 0) => {
        y = Math.max(0, y + mueve);
        scrollTo({ top: y, behavior: "instant" });
        if (barra) {
          ventana.escondida += barra;
          visualViewport!.dispatchEvent(new Event("resize"));
        }
        await new Promise(requestAnimationFrame);
        await new Promise((listo) => setTimeout(listo));
        cuadros.push({
          y: scrollY,
          avance: muro.style.visibility ? Number(muro.style.getPropertyValue("--avance")) : 0,
          oculto: encabezado.hasAttribute("data-oculto"),
          corrido: muro.style.translate,
        });
      };
      for (let i = 0; i < pasos; i++) await cuadro(2 * sentido);
      if (aviso) {
        // La página retrocede cuando la persona baja, y avanza cuando sube.
        const alto = async () => {
          for (let i = 0; i < 4; i++) await cuadro(0, (BARRA / 4) * sentido);
        };
        if (aviso === "antes") await alto();
        for (let i = 0; i < 4; i++)
          await cuadro((-MUEVE / 4) * sentido, aviso === "a la vez" ? (BARRA / 4) * sentido : 0);
        if (aviso === "después") await alto();
        for (let i = 0; i < pasos; i++) await cuadro(2 * sentido);
      }
      return cuadros;
    },
    { sentido, pasos, aviso, BARRA, MUEVE },
  );

/** Cuánto llega a retroceder el avance, en el sentido contrario al que va la persona. */
function retroceso(cuadros: Cuadro[], sentido: number) {
  let extremo = -Infinity;
  let peor = 0;
  for (const { avance } of cuadros) {
    extremo = Math.max(extremo, avance * sentido);
    peor = Math.max(peor, extremo - avance * sentido);
  }
  return peor;
}

for (const aviso of avisos) {
  test(`la barra del navegador no hace retroceder nada (el alto llega ${aviso})`, async ({
    page,
  }) => {
    await abrir(page);
    const baja = await mover(page, 1, 90, aviso);
    expect(retroceso(baja, 1), "al bajar, la montaña").toBe(0);
    const desde = baja.findIndex(({ oculto }) => oculto);
    expect(desde).toBeGreaterThan(0);
    expect(
      baja.slice(desde).every(({ oculto }) => oculto),
      "al bajar, el encabezado no aparece",
    ).toBe(true);

    // Más abajo, para tener recorrido al subir.
    await mover(page, 1, 60);
    const sube = await mover(page, -1, 90, aviso);
    expect(retroceso(sube, -1), "al subir, la montaña").toBe(0);
    const visible = sube.findIndex(({ oculto }) => !oculto);
    expect(visible).toBeGreaterThan(0);
    expect(
      sube.slice(visible).every(({ oculto }) => !oculto),
      "al subir, el encabezado no se esconde",
    ).toBe(true);
  });
}

test("si el alto llega a la vez, la montaña sigue sin pausa", async ({ page }) => {
  await abrir(page);
  const cuadros = await mover(page, 1, 90, "a la vez");
  const despues = cuadros.slice(94);
  // La montaña está fija arriba: baja lo que mide la barra, para no moverse en la pantalla.
  expect(cuadros[89]!.corrido).toBe("0px");
  expect(despues[0]!.corrido).toBe(`0px ${BARRA}px`);
  // 10 cuadros de 2 px después de la barra, ya avanzó.
  expect(despues[10]!.avance).toBeGreaterThan(despues[0]!.avance);
});

test("un cambio de dirección de verdad devuelve la montaña y el encabezado", async ({ page }) => {
  await abrir(page);
  const abajo = (await mover(page, 1, 120, "a la vez")).at(-1)!;
  expect(abajo.oculto).toBe(true);
  const sube = await mover(page, -1, 60);
  expect(sube.at(-1)!.avance).toBeLessThan(abajo.avance - 0.05);
  expect(sube.at(-1)!.oculto).toBe(false);
});

test("arriba del todo, la montaña queda completa y llega sin saltos", async ({ page }) => {
  await abrir(page);
  await mover(page, 1, 100, "a la vez");
  await mover(page, -1, 60, "a la vez");
  const llegada = [...(await mover(page, -1, 80)), ...(await mover(page, 0, 60))];
  expect(retroceso(llegada, -1)).toBe(0);
  const saltos = llegada.slice(1).map(({ avance }, i) => llegada[i]!.avance - avance);
  expect(Math.max(...saltos)).toBeLessThan(0.05);
  expect(llegada.at(-1)).toMatchObject({ y: 0, avance: 0, oculto: false });
  await expect(page.locator(".encabezado")).not.toHaveAttribute("data-vidrio");
});
