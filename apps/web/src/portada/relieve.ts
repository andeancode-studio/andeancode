// La montaña, en medidas propias: el logo va de 0 a 1 a lo ancho y la altura usa la misma medida.
// La usan el SVG quieto, al construir, y el canvas, en el navegador (D-033).

/** Alto del logo por cada unidad de ancho. */
export const ALTO = 0.56;
export const CURVAS = 16;
/** Dónde queda la cima, a lo ancho. */
export const CIMA = 0.612;
/** Hasta dónde llega la montaña a cada lado, para que alcance en pantallas muy anchas. */
export const BORDES = [-3, 2.2] as const;

// Los puntos de 0 a 1 son el logo; los demás, los cerros de los lados.
const CUMBRES = [
  [-3, 0.03],
  [-2.55, 0.12],
  [-2.2, 0.04],
  [-1.75, 0.13],
  [-1.35, 0.03],
  [-0.95, 0.09],
  [-0.62, 0.04],
  [-0.3, 0.12],
  [0, 0],
  [0.274, 0.732],
  [0.432, 0.383],
  [CIMA, 1],
  [0.797, 0.497],
  [0.886, 0.693],
  [1, 0],
  [1.2, 0.2],
  [1.42, 0.09],
  [1.7, 0.24],
  [2.2, 0.05],
] as const;

export const VERTICES = CUMBRES.map(([x]) => x);

function silueta(x: number) {
  const i = CUMBRES.findIndex(([borde]) => borde >= x);
  if (i <= 0) return CUMBRES.at(i)![1] * ALTO;
  const [x1, y1] = CUMBRES[i - 1]!;
  const [x2, y2] = CUMBRES[i]!;
  return (y1 + ((y2 - y1) * (x - x1)) / (x2 - x1)) * ALTO;
}

// La silueta ya calculada cada centésima: las curvas suaves la consultan miles de veces.
const TABLA = Array.from({ length: (BORDES[1] - BORDES[0]) * 100 + 1 }, (_, i) =>
  silueta(BORDES[0] + i / 100),
);
function consultar(x: number) {
  const lugar = Math.max(0, Math.min(TABLA.length - 1.001, (x - BORDES[0]) * 100));
  const i = Math.floor(lugar);
  return TABLA[i]! + (TABLA[i + 1]! - TABLA[i]!) * (lugar - i);
}

/** Qué tan suave es cada curva: la 0 es la silueta y las de adelante son cada vez más redondas. */
export const suavidad = (curva: number) => (curva ? 0.003 + 0.0048 * curva ** 1.55 : 0);

/** Altura de una curva en un punto: el promedio de la silueta alrededor, con más peso en el centro. */
export function altura(curva: number, x: number) {
  if (!curva) return silueta(x);
  let suma = 0;
  let peso = 0;
  for (let d = -2.4; d <= 2.4; d += 0.1) {
    const p = Math.exp((-d * d) / 2);
    suma += consultar(x + d * suavidad(curva)) * p;
    peso += p;
  }
  return (suma / peso) * (1 - 0.35 * cercania(curva));
}

/** De 0, la silueta, a 1, la curva más cercana. */
export const cercania = (curva: number) => curva / (CURVAS - 1);
/** Cuántos pasos baja cada curva. El tamaño del paso es `--paso`, en Portada.astro. */
export const bajada = (curva: number) => curva * (0.62 + 0.5 * cercania(curva));
/** Cuánto color `ladera` lleva cada curva; el resto es `noche`. */
export const color = (curva: number) => 0.07 + 0.93 * cercania(curva) ** 1.15;
export const opacidadLinea = (curva: number) => (curva ? 0.4 - 0.24 * cercania(curva) : 0);

/** El amanecer: una luz ancha y baja, con el centro escondido detrás de la montaña. */
export const SOL = { x: CIMA, y: 0.2, ancho: 0.8, alto: 0.54 };
/** Los dorados van casi opacos y de ahí pasan al verde. Un dorado transparente sobre la noche es café. */
export const LUZ = [
  [0, "amanecer", 1],
  [0.34, "amanecer", 1],
  [0.52, "oro", 0.9],
  [0.68, "ladera", 0.8],
  [1, "ladera", 0],
] as const;

/** Tramo de la cima que se enciende: de un lado al otro. */
export const CIMA_DORADA = [CIMA - 0.0432, CIMA + 0.048] as const;
