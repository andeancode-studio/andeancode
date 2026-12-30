import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { bajarA } from "./ayudas";

const fichas = {
  formon: "Que le pidan el mueble con las medidas puestas",
  musgo: "Que no le toque contestar «¿hay cupo?»",
  nacar: "Preguntan cuánto vale y no vuelven",
};

for (const [id, titular] of Object.entries(fichas)) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`${id} no tiene errores de accesibilidad ni desborda (${colorScheme})`, async ({
      page,
    }) => {
      const errores: string[] = [];
      page.on("console", (aviso) => aviso.type() === "error" && errores.push(aviso.text()));
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(`/ejemplos/${id}/`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(titular);
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      for (const width of [320, 844]) {
        await page.setViewportSize({ width, height: 640 });
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      }
      expect(errores).toEqual([]);
    });
  }

  test(`${id} abre la demo y lleva a las otras dos fichas`, async ({ page, request }) => {
    await page.goto(`/ejemplos/${id}/`);
    await expect(page.locator(".ficha .abrir")).toHaveAttribute("href", /^https:\/\//);
    const correo = page.getByRole("link", { name: "Escribirnos por correo" });
    await expect(correo).toHaveAttribute("href", /^mailto:.+subject=.+body=/);
    const otras = page.getByRole("navigation", { name: "Otros ejemplos" }).getByRole("link");
    await expect(otras).toHaveCount(2);
    for (const otra of await otras.all()) {
      expect((await request.get((await otra.getAttribute("href"))!)).status()).toBe(200);
    }
  });
}

test("/ejemplos/ lleva a la sección del inicio", async ({ page }) => {
  await page.goto("/ejemplos/");
  await expect(page).toHaveURL("/#ejemplos");
});

test("en Formón, el botón se pega solo cuando ya se ve buena parte del celular", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/ejemplos/formon/");
  const boton = page.locator(".ficha .abrir > span");
  await expect(page.locator(".ficha .celular")).toBeInViewport();
  await expect(boton).not.toBeInViewport();
  await bajarA(page, 250);
  await expect(boton).toBeInViewport({ ratio: 1 });
  const arriba = await page
    .locator(".ficha .celular")
    .evaluate((celular) => celular.getBoundingClientRect().top);
  expect((await boton.boundingBox())!.y - arriba).toBeGreaterThan(200);
});

test("en Formón, el tamaño y la madera cambian el dibujo sin JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL: baseURL! });
  await page.goto("/ejemplos/formon/");
  const mesa = page.locator(".mesa");
  const antes = (await mesa.boundingBox())!.width;
  await page.getByText("8 puestos").click();
  await expect(page.getByText("220 cm", { exact: true })).toBeVisible();
  await expect
    .poll(async () => (await mesa.boundingBox())!.width / antes)
    .toBeCloseTo(220 / 180, 1);
  await page.close();
});

test("en Musgo, el calendario no deja escoger lo ocupado y el mensaje cambia", async ({ page }) => {
  await page.goto("/ejemplos/musgo/");
  const dia = (numero: number) =>
    page.getByRole("button", { name: new RegExp(`^${numero} de enero`) });
  const mensaje = page.locator(".mensaje");
  await expect(dia(8)).toBeDisabled();
  await dia(16).click();
  await expect(mensaje).toContainText("Salida: por escoger");
  await expect(mensaje).not.toContainText("Toque");
  await dia(18).click();
  await expect(mensaje).toContainText("Llegada: sáb 16 ene");
  await expect(mensaje).toContainText("Salida: lun 18 ene (2 noches)");
  await expect(page.getByRole("status")).toHaveText("2 noches");
  // Con un día ocupado en medio, empieza de nuevo en vez de cruzarlo.
  await dia(14).focus();
  await page.keyboard.press("Enter");
  await dia(16).focus();
  await page.keyboard.press("Enter");
  await expect(mensaje).toContainText("Llegada: sáb 16 ene");
  // El primer día ocupado sirve para salir: esa noche ya no la usa.
  await dia(7).click();
  await expect(dia(9)).toBeDisabled();
  await dia(8).click();
  await expect(mensaje).toContainText("Salida: vie 8 ene (1 noche)");
  await dia(16).click();
  await expect(dia(8)).toBeDisabled();
});

test("en Musgo, las preguntas también están en inglés", async ({ page }) => {
  await page.goto("/ejemplos/musgo/");
  await page.getByText("English", { exact: true }).click();
  await page.getByText("Is there parking?").click();
  await expect(page.getByText("Yes, there is free parking")).toBeVisible();
  await expect(page.getByText("¿Hay parqueadero?")).toBeHidden();
});

test("en Nácar, el implante se arma y las cuotas cambian con el teclado", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/ejemplos/nacar/");
  const corona = page.locator(".implante .corona");
  const antes = (await corona.boundingBox())!.y;
  await page.getByRole("checkbox", { name: "Armar el implante" }).press("Space");
  expect((await corona.boundingBox())!.y).toBeGreaterThan(antes);
  await expect(page.getByText("Separar el implante")).toBeVisible();
  const barra = page.locator(".plazos i").first();
  const alto = (await barra.boundingBox())!.height;
  await page.getByRole("radio", { name: "2", exact: true }).press("ArrowRight");
  await expect.poll(async () => (await barra.boundingBox())!.height / alto).toBeCloseTo(1.5, 1);
});

for (const width of [320, 390]) {
  test(`en Nácar, a ${width} el celular va al lado del implante`, async ({ page }) => {
    await page.setViewportSize({ width, height: 664 });
    await page.goto("/ejemplos/nacar/");
    const implante = (await page.locator(".arma").boundingBox())!;
    const celular = (await page.locator(".ficha .celular").boundingBox())!;
    expect(celular.x).toBeGreaterThan(implante.x + implante.width);
    expect(celular.y).toBe(implante.y);
  });
}
