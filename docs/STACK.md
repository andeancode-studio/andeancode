# Versiones

Fijadas el 18 de diciembre de 2026, sin rangos; revisadas el 30 de diciembre.
Dependabot propone las actualizaciones cada lunes.

| Pieza | Versión |
| --- | --- |
| Node | 26 LTS en el CI; desde 24.16 en local |
| pnpm | 12.23.0 |
| TypeScript | 6.0.3 |
| Astro / @astrojs/svelte | 7.5.3 / 9.1.7 |
| Svelte | 5.63.0 |
| SvelteKit / adapter-cloudflare | 3.7.0 / 10.1.0 |
| Vite | 8.4.6 |
| Tailwind CSS | 4.3.5 |
| Drizzle ORM / drizzle-kit | 0.45.4 / 0.31.11 |
| Zod | 4.6.7 |
| ulid (ids de la base) | 3.0.2 |
| jose (tokens de Access) | 6.3.1 |
| Wrangler / cf | 4.177.0 / 1.4.0 |
| Vitest | 5.1.2 |
| Playwright / axe | 1.66.1 / 4.14.1 |
| Lighthouse CI | 0.18.0 |
| ESLint / Prettier | 10.17.0 / 3.10.3 |

## Notas

- **TypeScript 6, no 7:** la 7.1 ya es estable, pero `@astrojs/check` 0.9.12 solo acepta hasta la 6
  y `typescript-eslint` 8.77 pide menos de 6.1 (revisado el 30 de diciembre de 2026). Se sube cuando
  los dos la acepten; `svelte-check` ya lo hace.
- **Drizzle 0.45, no la 1.0:** sigue en versión candidata.
- **SvelteKit 3:** la configuración va en `vite.config.ts` y el alias es `#lib`, declarado en
  `package.json`. El adaptador lee `cloudflare.config.ts` y ya no usa `wrangler.jsonc`.
- **Worker de captura:** usa Wrangler y `wrangler.jsonc`.
- **Worker con Vitest normal:** `@cloudflare/vitest-pool-workers` todavía pide Vitest 4. El Worker se
  prueba llamando a su función `fetch`.
- **Geologica:** archivo recortado en `packages/tokens`, con licencia OFL. No es una dependencia; cómo se
  genera está en su [README](../packages/tokens/README.md).
- **Letras de los ejemplos:** Fraunces, Newsreader y Archivo, recortadas en `apps/web/src/ejemplos/fuentes`,
  con licencia OFL. Tampoco son dependencias (D-038). Su origen y el de las fotos:
  [apps/web/CREDITOS.md](../apps/web/CREDITOS.md).
