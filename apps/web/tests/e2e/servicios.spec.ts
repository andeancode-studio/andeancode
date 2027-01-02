import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { asentada, conConstruccion, deslizar, dondeVa } from "./ayudas";

const hoja = (page: Page) => page.getByRole("dialog", { name: "Tipo de página" });
const actual = (page: Page) => page.locator(".detalle[data-esta]");
const fila = (page: Page, tipo: string) => page.locator(`.tipo[data-abre=${tipo}]`);
const buscador = (page: Page) => page.locator("dialog.buscador");
const esCelular = (page: Page) => page.viewportSize()!.width < 960;

/** Espera a que la hoja termine de abrirse o de cambiar de tarjeta. */
async function quieta(page: Page) {
  await expect(page.locator(".hoja-tipo[data-suelta]")).toHaveCount(0);
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map(({ finished }) => finished.catch(() => undefined))),
  );
}

async function abrir(page: Page, tipo: string) {
  await fila(page, tipo).click();
  await expect(hoja(page)).toBeVisible();
  await quieta(page);
}

test.describe("los cuatro tipos", () => {
  test.beforeEach(async ({ page }) => {
    await conConstruccion(page, "todas");
    await page.goto("/#servicios");
    await asentada(page);
  });

  test("cada uno dice su precio, y al tocarlo se ve lo suyo sin que la página se mueva", async ({
    page,
  }) => {
    for (const [tipo, nombre, precio, incluye] of [
      ["conozcan", "Para que lo conozcan", "Desde $1.111.000", "Fotos, horario y mapa"],
      ["catalogo", "Para mostrar lo que vende", "Desde $2.222.000", "Hasta 20 productos con fotos"],
      ["reservas", "Para recibir reservas o citas", "Desde $3.333.000", "Calendario u horarios"],
      ["tienda", "Para vender y cobrar en línea", "Desde $4.444.000", "Panel de productos"],
    ] as const) {
      await fila(page, tipo).scrollIntoViewIfNeeded();
      await expect(fila(page, tipo)).toContainText(precio);
      const antes = await dondeVa(page);
      await fila(page, tipo).click();
      await expect(actual(page).getByRole("heading", { name: nombre })).toBeVisible();
      await expect(actual(page)).toContainText(precio);
      await expect(actual(page)).toContainText(incluye);
      await expect(actual(page)).toContainText("Renovar el dominio cada año");
      await expect(actual(page).getByText(/^Le sirve a:/)).toBeVisible();
      if (esCelular(page)) await page.goBack();
      expect(await dondeVa(page)).toBe(antes);
    }
  });

  test("el panel se puede sumar donde sirve, y dice quién paga el alojamiento", async ({
    page,
  }) => {
    for (const [tipo, panel] of [
      ["conozcan", false],
      ["catalogo", true],
      ["reservas", true],
      ["tienda", false],
    ] as const) {
      const detalle = page.locator(`#pagina-${tipo}`);
      await expect(detalle.locator(".sumar")).toHaveCount(panel ? 1 : 0);
      if (!panel) continue;
      await expect(detalle.locator(".sumar")).toContainText("Suma desde $5.555.000.");
      await expect(detalle.locator(".sumar")).toContainText("Usted paga el alojamiento");
    }
  });

  test("sin panel el dueño confirma el cupo; con él se tachan los días y se puede cobrar", async ({
    page,
  }) => {
    const reservas = page.locator("#pagina-reservas");
    await expect(reservas.locator(".frase")).toContainText("usted confirma si hay cupo");
    await expect(reservas.locator(".no")).not.toContainText("Pagos en línea");
    await expect(reservas.locator(".sumar")).toContainText("Los días ocupados salen tachados.");
    await expect(reservas.locator(".sumar")).toContainText(
      "También puede cobrar la cita o un abono al reservar: se cotiza.",
    );
    await expect(reservas.locator(".sumar")).toContainText("la comisión de cada pago");
    // La pantalla dibujada y la miniatura no muestran nada que la página no haga.
    const tachados = await page
      .locator(".pagina.reservas .dias span")
      .evaluateAll((dias) => [
        dias.length,
        dias.filter((dia) => getComputedStyle(dia).textDecorationLine !== "none").length,
      ]);
    expect(tachados).toEqual([42, 0]);
  });

  test("en catálogo, «Pagos en línea» lleva a la tienda sin mover la página", async ({ page }) => {
    await fila(page, "catalogo").click();
    const antes = await dondeVa(page);
    const enlace = actual(page).getByRole("link", { name: "Para vender y cobrar en línea" });
    await enlace.focus();
    await page.keyboard.press("Enter");
    await quieta(page);
    await expect(actual(page)).toHaveId("pagina-tienda");
    await expect(actual(page).getByRole("heading", { level: 3 })).toBeFocused();
    expect(await dondeVa(page)).toBe(antes);
    if (!esCelular(page)) return;
    await expect(hoja(page).getByRole("button", { name: "Siguiente" })).toBeDisabled();
    await page.goBack();
    await expect(hoja(page)).toBeHidden();
    await expect(fila(page, "catalogo")).toBeFocused();
  });

  test("cada tipo se dice en 85 palabras o menos, y reservas en 100", async ({ page }) => {
    for (const tipo of ["conozcan", "catalogo", "reservas", "tienda"]) {
      const palabras = await page.locator(`#pagina-${tipo}`).evaluate((detalle) => {
        const copia = detalle.cloneNode(true) as HTMLElement;
        for (const fuera of copia.querySelectorAll("[aria-hidden=true], details > p"))
          fuera.remove();
        // Un espacio entre etiquetas, para no pegar palabras.
        return copia.innerHTML.replace(/<[^>]*>/g, " ").match(/[\p{L}\d][^\s]*/gu)!.length;
      });
      expect(palabras, tipo).toBeLessThanOrEqual(tipo === "reservas" ? 100 : 85);
    }
  });

  test("el botón abre el mensaje con el tipo escrito", async ({ page }) => {
    await expect(page.locator("#pagina-reservas .pedir a")).toHaveAttribute(
      "href",
      `https://wa.me/000?text=${encodeURIComponent("Hola. Me interesa una página para recibir reservas o citas. Mi negocio es: ")}`,
    );
  });
});

test.describe("la hoja del celular", () => {
  test.skip(({ isMobile }) => !isMobile, "La hoja solo existe en el celular.");
  test.use({ viewport: { width: 390, height: 664 } });

  test.beforeEach(async ({ page }) => {
    await conConstruccion(page, "todas");
    await page.goto("/#servicios");
    await asentada(page);
  });

  for (const tipo of ["conozcan", "catalogo", "reservas", "tienda"]) {
    test(`${tipo}: lo esencial se ve sin bajar a 390 x 664`, async ({ page }) => {
      await abrir(page, tipo);
      const partes = ["h3", ".vale", ".frase", ".globo", ".listas", ".pedir a"];
      if (tipo === "catalogo" || tipo === "reservas") partes.push(".sumar", ".probar");
      const boton = (await actual(page).locator(".pedir a").boundingBox())!;
      for (const parte of partes) {
        const caja = (await actual(page).locator(parte).first().boundingBox())!;
        expect(caja.y, parte).toBeGreaterThanOrEqual(0);
        if (parte !== ".pedir a")
          expect(caja.y + caja.height, parte).toBeLessThanOrEqual(boton.y + 1);
      }
      expect(boton.y + boton.height).toBeLessThanOrEqual(664);
    });
  }

  test("«Atrás», «Cerrar» y Escape la cierran, la página queda igual y el foco vuelve", async ({
    page,
  }) => {
    const antes = await dondeVa(page);
    for (const cerrar of [
      () => page.goBack(),
      () => hoja(page).getByRole("button", { name: "Cerrar" }).click(),
      () => page.keyboard.press("Escape"),
    ]) {
      await abrir(page, "catalogo");
      await cerrar();
      await expect(hoja(page)).toBeHidden();
      expect(await dondeVa(page)).toBe(antes);
      await expect(fila(page, "catalogo")).toBeFocused();
    }
  });

  test("al recargar con la hoja abierta sigue ahí, y «Atrás» la cierra y devuelve el foco", async ({
    page,
  }) => {
    await abrir(page, "catalogo");
    await page.reload();
    await expect(hoja(page)).toBeVisible();
    await page.goBack();
    await expect(hoja(page)).toBeHidden();
    await expect(fila(page, "catalogo")).toBeFocused();
    expect(await page.evaluate(() => history.state)).toBeNull();
    // «Adelante» no deja un paso muerto.
    await page.goForward();
    await expect.poll(() => page.evaluate(() => history.state)).toBeNull();
    await expect(hoja(page)).toBeHidden();
  });

  test("«Siguiente» y «Anterior» pasan de una en una, también con toques seguidos", async ({
    page,
  }) => {
    await abrir(page, "conozcan");
    const [anterior, siguiente] = ["Anterior", "Siguiente"].map((name) =>
      hoja(page).getByRole("button", { name }),
    );
    await expect(anterior!).toBeDisabled();
    await siguiente!.click();
    await siguiente!.click();
    await quieta(page);
    await expect(actual(page)).toHaveId("pagina-reservas");
    await expect(actual(page).getByRole("heading", { level: 3 })).toBeFocused();
    await siguiente!.click();
    await quieta(page);
    await expect(siguiente!).toBeDisabled();
    await anterior!.click();
    await quieta(page);
    await expect(actual(page)).toHaveId("pagina-reservas");
    // Cambiar de tarjeta no llena el historial: «Atrás» cierra de una vez.
    await page.goBack();
    await expect(hoja(page)).toBeHidden();
  });

  test.describe("con el dedo", () => {
    test.skip(({ browserName }) => browserName !== "chromium", "Solo Chromium simula el dedo.");

    test("la tarjeta lo sigue, cambia hacia los dos lados y vuelve si la persona se arrepiente", async ({
      page,
    }) => {
      await abrir(page, "catalogo");
      const soltar = await deslizar(page, [300, 300], [-200, 4], { suelta: false });
      const corrida = (await actual(page).boundingBox())!.x;
      expect(corrida).toBeLessThan(-150);
      expect(corrida).toBeGreaterThan(-215);
      await soltar();
      await quieta(page);
      await expect(actual(page)).toHaveId("pagina-reservas");

      await deslizar(page, [80, 300], [200, 4]);
      await quieta(page);
      await expect(actual(page)).toHaveId("pagina-catalogo");

      // Poco, y quieto antes de soltar.
      await deslizar(page, [300, 300], [-70, 2], { pausa: 6 });
      await quieta(page);
      await expect(actual(page)).toHaveId("pagina-catalogo");
      expect((await actual(page).boundingBox())!.x).toBe(0);
    });

    test("dos deslizadas seguidas avanzan dos tarjetas", async ({ page }) => {
      await abrir(page, "conozcan");
      await deslizar(page, [320, 300], [-220, 2]);
      await deslizar(page, [320, 300], [-220, 2]);
      await quieta(page);
      await expect(actual(page)).toHaveId("pagina-reservas");
    });

    test("deslizar sobre el botón o un ejemplo no los abre, y hacia abajo baja la tarjeta", async ({
      page,
    }) => {
      await abrir(page, "catalogo");
      const aqui = page.url();
      for (const parte of [".pedir a", ".probar a"]) {
        const { x, y, width, height } = (await actual(page).locator(parte).boundingBox())!;
        await deslizar(page, [x + width - 20, y + height / 2], [-200, 0]);
        await quieta(page);
        await expect(actual(page)).toHaveId("pagina-reservas");
        // El imán soltó el botón.
        await expect(page.locator("#pagina-catalogo .pedir [data-iman]")).toHaveCount(0);
        await hoja(page).getByRole("button", { name: "Anterior" }).click();
        await quieta(page);
      }
      expect(page.url()).toBe(aqui);
      await deslizar(page, [150, 420], [3, -200]);
      await expect
        .poll(() => actual(page).evaluate(({ scrollTop }) => scrollTop))
        .toBeGreaterThan(20);
      await expect(actual(page)).toHaveId("pagina-catalogo");
    });

    test("en la primera no hay anterior: cede un poco y vuelve", async ({ page }) => {
      await abrir(page, "conozcan");
      await deslizar(page, [80, 300], [220, 0]);
      await quieta(page);
      await expect(actual(page)).toHaveId("pagina-conozcan");
      expect((await actual(page).boundingBox())!.x).toBe(0);
    });
  });

  test("al volver de un ejemplo, la hoja sigue abierta en el mismo tipo", async ({ page }) => {
    await page.route("https://**", (route) =>
      route.fulfill({ contentType: "text/html", body: "<h1>Demo</h1>" }),
    );
    await abrir(page, "conozcan");
    await hoja(page).getByRole("button", { name: "Siguiente" }).click();
    await quieta(page);
    await actual(page)
      .getByRole("link", { name: /^Abrir Formón/ })
      .click();
    await expect(page.getByRole("heading", { name: "Demo" })).toBeVisible();
    await page.goBack();
    await expect(hoja(page)).toBeVisible();
    await expect(actual(page)).toHaveId("pagina-catalogo");
    await page.goBack();
    await expect(hoja(page)).toBeHidden();
  });

  test("con movimiento reducido cambia sin moverse", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await abrir(page, "conozcan");
    await hoja(page).getByRole("button", { name: "Siguiente" }).click();
    await expect(actual(page)).toHaveId("pagina-catalogo");
    const activas = await page.evaluate(() =>
      document
        .getAnimations()
        .filter(({ effect }) => (effect as KeyframeEffect).target?.closest(".hoja-tipo"))
        .map((animacion) => (animacion as CSSTransition).transitionProperty)
        .filter((que) => !/color/.test(que ?? "")),
    );
    expect(activas).toEqual([]);
  });
});

test.describe("el buscador", () => {
  test.beforeEach(async ({ page }) => {
    await conConstruccion(page, "todas");
    await page.goto("/#servicios");
    await asentada(page);
    await page.getByRole("button", { name: /Díganos qué negocio tiene/ }).click();
  });

  const opciones = (page: Page) => buscador(page).locator("[data-opcion]:visible");

  test("se entiende al abrir y ofrece seis negocios, no la lista completa", async ({ page }) => {
    await expect(
      buscador(page).getByText("Escriba qué negocio tiene y le decimos qué páginas le sirven."),
    ).toBeVisible();
    await expect(buscador(page).locator("[data-negocio]")).toHaveCount(6);
  });

  test("una inmobiliaria ve tres páginas, cada una con su razón y su precio, y abre la que escoja", async ({
    page,
  }) => {
    await page.getByRole("textbox", { name: /^Escriba qué negocio/ }).fill("inmobiliaria");
    await expect(opciones(page)).toHaveCount(3);
    await expect(opciones(page).filter({ hasText: "fotos" })).toContainText("Desde $2.222.000");
    await expect(opciones(page).filter({ hasText: "visita" })).toContainText("Desde $3.333.000");
    await expect(
      buscador(page).getByText("Si necesita varias cosas, se las cotizamos juntas."),
    ).toBeVisible();
    await opciones(page).filter({ hasText: "visita" }).getByRole("link").click();
    await expect(actual(page)).toHaveId("pagina-reservas");
    await expect(actual(page)).toBeVisible();
    // En el celular, «Atrás» vuelve a las respuestas para comparar.
    if (!esCelular(page)) return;
    await page.goBack();
    await expect(hoja(page)).toBeHidden();
    await expect(opciones(page)).toHaveCount(3);
  });

  test("entiende sin tildes, con errores y con Enter", async ({ page }) => {
    const campo = page.getByRole("textbox", { name: /^Escriba qué negocio/ });
    for (const texto of ["barberia", "peluqeria", "vendo arepas"]) {
      await campo.fill(texto);
      await campo.press("Enter");
      await expect(opciones(page).first()).toBeVisible();
      expect(await opciones(page).count()).toBeLessThanOrEqual(3);
    }
  });

  test("si no está seguro, pregunta: contesta por el que se toque o por ninguno", async ({
    page,
  }) => {
    const campo = page.getByRole("textbox", { name: /^Escriba qué negocio/ });
    await campo.fill("taller");
    await campo.press("Enter");
    await expect(opciones(page)).toHaveCount(0);
    await expect(buscador(page).locator("[data-negocio]").first()).toBeFocused();
    await buscador(page).getByRole("button", { name: "Taller de motos" }).click();
    await expect(opciones(page)).toHaveCount(2);
    await campo.fill("taller");
    await buscador(page).getByRole("button", { name: "Otro negocio" }).click();
    await expect(opciones(page)).toHaveCount(4);
    // Si lo llama de otra manera, se dice por cuál contesta.
    await campo.fill("odontólogo");
    await expect(buscador(page).getByText("Negocio: Dentista")).toBeVisible();
  });

  test("a medio escribir no dice que el negocio no está", async ({ page }) => {
    await page.getByRole("textbox", { name: /^Escriba qué negocio/ }).fill("submari");
    await page.waitForTimeout(300);
    const noEsta = buscador(page).getByRole("heading", { name: "No lo tenemos en la lista" });
    await expect(noEsta).toBeHidden();
    await expect(noEsta).toBeVisible();
  });

  test("si no conoce el negocio, muestra los cuatro y cómo escribirnos", async ({ page }) => {
    await page.getByRole("textbox", { name: /^Escriba qué negocio/ }).fill("submarinos");
    await expect(opciones(page)).toHaveCount(4);
    await expect(
      buscador(page).getByRole("link", { name: "Pregúntenos por WhatsApp" }),
    ).toHaveAttribute("href", /^https:\/\/wa\.me\/000\?text=/);
    await buscador(page).getByRole("button", { name: "Borrar" }).click();
    await expect(buscador(page).locator("[data-negocio]:visible")).toHaveCount(6);
  });

  test("se cierra con «Atrás» y no tiene errores de axe", async ({ page }) => {
    await page.getByRole("textbox", { name: /^Escriba qué negocio/ }).fill("restaurante");
    await expect(opciones(page)).toHaveCount(3);
    await page.waitForTimeout(500);
    const { violations } = await new AxeBuilder({ page }).include(".buscador").analyze();
    expect(violations).toEqual([]);
    await page.goBack();
    await expect(buscador(page)).toBeHidden();
  });
});

test("tocar lo que se abre o se cambia nunca mueve la página", async ({ page }) => {
  await conConstruccion(page, "todas");
  await page.goto("/");
  for (const parte of [
    "label[for=quien-andeancode]",
    "label[for=quien-usted]",
    ".preguntas summary >> nth=0",
    ".preguntas summary >> nth=4",
    ".pestanas label[for=ver-formon]",
    "#proceso summary >> nth=2",
  ]) {
    const cosa = page.locator(parte);
    if (!(await cosa.isVisible())) continue; // En PC, el proceso ya está abierto.
    // Con el borde de arriba fuera de la pantalla: ahí es donde el navegador querría moverla.
    await cosa.evaluate((e) =>
      scrollTo({ top: scrollY + e.getBoundingClientRect().top + 12, behavior: "instant" }),
    );
    await page.waitForTimeout(400);
    const { x, y, width, height } = (await cosa.boundingBox())!;
    const antes = await dondeVa(page);
    await page.mouse.click(x + width / 2, y + height - 6);
    await page.waitForTimeout(500);
    expect(await dondeVa(page), parte).toBe(antes);
  }
});

test("si se llegó por el enlace de la portada, abrir y cerrar tampoco la mueve", async ({
  page,
}) => {
  await conConstruccion(page, "todas");
  await page.goto("/");
  await page.getByRole("link", { name: "Ver páginas y precios" }).first().click();
  await asentada(page);
  await page.mouse.move(100, 300);
  await page.evaluate(() => scrollBy({ top: 230, behavior: "instant" }));
  const antes = await dondeVa(page);
  const abridores = [page.getByRole("button", { name: /Díganos qué negocio tiene/ })];
  if (esCelular(page)) abridores.push(fila(page, "tienda"));
  for (const abridor of abridores) {
    for (const cerrar of [() => page.goBack(), () => page.keyboard.press("Escape")]) {
      await abridor.click();
      await expect(page.locator("dialog[open]")).toBeVisible();
      await cerrar();
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await page.waitForTimeout(400);
      expect(await dondeVa(page)).toBe(antes);
    }
  }
});

test("quién hace los cambios se escoge con el teclado", async ({ page }) => {
  await conConstruccion(page, "todas");
  await page.goto("/");
  await expect(page.getByText("Se suma al precio: desde $5.555.000")).toBeVisible();
  await expect(page.getByText("Nuestros ejemplos no traen panel.")).toBeVisible();
  await page.locator("#quien-usted").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByText("Desde $6.666.000 al mes")).toBeVisible();
  await expect(page.getByText("Desde $7.777.000 al mes")).toBeVisible();
  await expect(page.getByText("Se suma al precio: desde $5.555.000")).toBeHidden();
});

test("desde un ejemplo y desde una ficha se llega a su tipo", async ({ page }) => {
  await conConstruccion(page, "todas");
  await page.goto("/");
  await page
    .locator(".ejemplos")
    .getByRole("link", { name: "para recibir reservas" })
    .first()
    .click();
  await expect(actual(page)).toHaveId("pagina-reservas");
  await expect(actual(page).getByRole("heading", { level: 3 })).toBeInViewport();
  await page.goto("/ejemplos/formon/");
  await page.getByRole("link", { name: "para mostrar lo que vende" }).click();
  await expect(actual(page)).toHaveId("pagina-catalogo");
  await expect(actual(page).getByRole("heading", { level: 3 })).toBeInViewport();
});

test.describe("sin todos los precios", () => {
  test("si no hay ninguno, la página se lee natural", async ({ page }) => {
    await conConstruccion(page, "sin-precios");
    await page.goto("/");
    await expect(page.locator(".tipo").getByText("Precio por escrito")).toHaveCount(4);
    await expect(
      page.getByText("El precio se lo damos por escrito antes de que pague."),
    ).toBeVisible();
    await expect(page.locator("#pagina-catalogo .sumar")).toContainText(
      "Tiene un costo adicional.",
    );
    await expect(page.locator(".opcion").first()).toContainText("Qué incluye cada una");
    expect(await page.locator("body").innerText()).not.toMatch(/\$|undefined/);
  });

  test("si falta uno o está mal escrito, solo ese sale sin precio", async ({ page }) => {
    await conConstruccion(page, "incompleta");
    await page.goto("/");
    await expect(fila(page, "conozcan")).toContainText("Precio por escrito");
    await expect(fila(page, "catalogo")).toContainText("Desde $2.222.000");
    await expect(fila(page, "reservas")).toContainText("Precio por escrito");
    await expect(fila(page, "tienda")).toContainText("Precio por escrito");
    await expect(page.locator(".opcion").first()).toContainText("Desde $2.222.000");
    await page.locator("label[for=quien-andeancode]").click();
    await expect(page.getByText("Desde $6.666.000 al mes")).toBeVisible();
    await expect(page.getByText("Precio al mes, por escrito")).toBeVisible();
    expect(await page.locator("body").innerText()).not.toMatch(/gratis|-1|undefined/);
  });
});

test("sin JavaScript se leen los cuatro tipos, los cambios y las preguntas", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: baseURL! });
  await conConstruccion(page, "todas");
  await page.goto("/");
  await expect(page.locator(".detalles > .detalle:visible")).toHaveCount(4);
  await expect(page.getByRole("button", { name: /Díganos qué negocio/ })).toBeHidden();
  await page.locator("label[for=quien-andeancode]").click();
  await expect(page.getByText("Desde $6.666.000 al mes")).toBeVisible();
  await page.getByText("¿Qué es un cambio pequeño?").click();
  await expect(page.getByText(/^Un texto, una foto, un precio o el horario/)).toBeVisible();
  await page.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`abierto, ningún tipo tiene errores de axe (${colorScheme})`, async ({ page }) => {
    await conConstruccion(page, "todas");
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto("/#servicios");
    for (const tipo of ["catalogo", "tienda"]) {
      await fila(page, tipo).click();
      await expect(actual(page)).toHaveId(`pagina-${tipo}`);
      const { violations } = await new AxeBuilder({ page }).include(".detalles").analyze();
      expect(violations).toEqual([]);
      if (esCelular(page)) await page.goBack();
    }
  });
}

test("cumple los topes de largo y nada se sale de la pantalla", async ({ page }) => {
  await conConstruccion(page, "sin-precios");
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height, pantallas] of [
    [390, 844, 8],
    [1366, 768, 7.5],
  ] as const) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const alto = await page.evaluate(() => document.documentElement.scrollHeight);
    expect(alto / height).toBeLessThanOrEqual(pantallas);
  }
  for (const width of [320, 360, 1024, 1920, 2560]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
});
