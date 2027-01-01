// Dirección pública de la página, sin barra final (D-037). Mientras esté vacía, la página no se
// indexa: así ninguna vista previa ni el dominio de workers.dev terminan en Google.
const dominio = import.meta.env.PUBLIC_SITIO?.replace(/\/+$/, "") || undefined;

export const sitio = dominio ? new URL(dominio) : undefined;
export const indexable = sitio !== undefined;

/** Dirección completa de una ruta interna, o undefined si aún no hay dominio. */
export const direccion = (ruta: string) => (sitio ? new URL(ruta, sitio).toString() : undefined);

/** Las páginas que se publican en el mapa del sitio. */
// `/ejemplos/` no va: solo lleva al inicio y tiene `noindex`.
export const paginas = [
  "/",
  "/ejemplos/musgo/",
  "/ejemplos/nacar/",
  "/ejemplos/formon/",
  "/privacidad/",
];
