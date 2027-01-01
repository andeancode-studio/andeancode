import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";

/** Responde con la construcción que tiene todas las secciones, en vez de la que se publica. */
export async function conTodasLasSecciones(page: Page) {
  await page.route("**/*", (route) => {
    const { pathname } = new URL(route.request().url());
    const archivo = join("./.astro/todas", pathname, pathname.endsWith("/") ? "index.html" : "");
    return existsSync(archivo) ? route.fulfill({ path: archivo }) : route.fulfill({ status: 404 });
  });
}

/** Desplaza de inmediato, sin la animación de `scroll-behavior`. */
export const bajarA = (page: Page, top: number) =>
  page.evaluate((y) => scrollTo({ top: y, behavior: "instant" }), top);
