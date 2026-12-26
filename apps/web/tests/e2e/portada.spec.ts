import { expect, test } from "@playwright/test";

const quieta = ".portada svg.quieta";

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
    const alto = (await page.locator(".portada").boundingBox())!.height;
    expect(alto).toBeLessThanOrEqual(page.viewportSize()!.height + 1);
    await page.close();
  });
}
