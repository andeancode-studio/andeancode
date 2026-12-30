/**
 * Enlaces `?r=` (P5): cada prospecto recibe un código propio, y la demo lo envía con su visita.
 * El código no lleva datos de personas: solo el nombre del negocio, recortado, y un sufijo al azar.
 */

/** Dirección pública de cada demo. Cambian cuando haya dominio propio (6 de enero). */
export const URL_DEMOS = {
  musgo: "https://demo-musgo.andeancode.workers.dev/",
  nacar: "https://demo-nacar.andeancode.workers.dev/",
  formon: "https://demo-formon.andeancode.workers.dev/",
} as const;

export type DemoConUrl = keyof typeof URL_DEMOS;

/** Igual que el contrato de captura: 3 a 40 letras minúsculas, números o guiones. */
export const PATRON_CODIGO = /^[a-z0-9][a-z0-9-]{2,39}$/;

const ALFABETO = "abcdefghijkmnpqrstuvwxyz23456789";
const LARGO_BASE = 24;

/** "Panadería La Espiga" → "panaderia-la-espiga". */
export function baseDelCodigo(nombre: string): string {
  const base = nombre
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, LARGO_BASE)
    .replace(/^-+|-+$/g, "");
  return base.length >= 2 ? base : "demo";
}

/** Un sufijo de 4 caracteres, sin letras que se confundan (l, o, 0, 1). */
export function sufijoAlAzar(azar: (n: number) => Uint8Array = aleatorios): string {
  return Array.from(azar(4), (byte) => ALFABETO[byte % ALFABETO.length]).join("");
}

const aleatorios = (n: number) => crypto.getRandomValues(new Uint8Array(n));

export const codigoParaEmpresa = (nombre: string, sufijo = sufijoAlAzar()) =>
  `${baseDelCodigo(nombre)}-${sufijo}`;

/** El enlace que se le envía al prospecto. */
export function urlDelEnlace(demo: DemoConUrl, codigo: string): string {
  const url = new URL(URL_DEMOS[demo]);
  url.searchParams.set("r", codigo);
  return url.toString();
}
