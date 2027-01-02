# Página pública

La vitrina de AndeanCode: Astro estático, islas de Svelte y Tailwind. **Dueño: Samuel**, con una
excepción: el bloque W6 (legales y SEO) lo hace Juan Camilo aquí (D-015).

- `pnpm dev:web` (desde la raíz): la página en `http://localhost:4321`.
- `pnpm simulacion`: la API de captura simulada, para el formulario (W5).
- Copie `.env.example` como `.env`. Con `PUBLIC_SECCIONES=todas` el menú muestra también las secciones que
  faltan.
- Para verla en el celular, con los dos en el mismo wifi: `pnpm build` y luego
  `pnpm --filter @andeancode/web preview --host`. Abra en el celular la dirección que dice «Network».

`PUBLIC_SITIO` (la dirección pública) solo se llena en producción: sin él la página no se indexa
(D-037). La política de datos está en `src/pages/privacidad.astro`.

La página solo envía datos a la API de captura. Nunca lee la base de datos (D-007).
