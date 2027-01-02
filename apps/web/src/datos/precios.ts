// Los precios «desde» salen de la configuración privada (D-011 y D-039): en este repositorio no hay cifras.
// Si una falta o está mal escrita, eso sale sin precio y con un texto natural.
const VARIABLES = {
  conozcan: "PUBLIC_PRECIO_CONOZCAN",
  catalogo: "PUBLIC_PRECIO_CATALOGO",
  reservas: "PUBLIC_PRECIO_RESERVAS",
  tienda: "PUBLIC_PRECIO_TIENDA",
  panel: "PUBLIC_PRECIO_PANEL",
  esencial: "PUBLIC_PRECIO_ESENCIAL_MES",
  prioritario: "PUBLIC_PRECIO_PRIORITARIO_MES",
} as const;

export type ConPrecio = keyof typeof VARIABLES;
export type Precios = Record<ConPrecio, string | undefined>;

/** Solo números, sin puntos ni signos: «1234000». Cualquier otra cosa no se publica. */
export function leerPrecio(valor: unknown) {
  const texto = String(valor ?? "").trim();
  if (!/^[1-9]\d{3,8}$/.test(texto)) return undefined;
  return `$${texto.replace(/\B(?=(\d{3})+$)/g, ".")}`;
}

export function leerPrecios(entorno: Record<string, unknown>): Precios {
  const pares = Object.entries(VARIABLES).map(([que, variable]) => {
    const precio = leerPrecio(entorno[variable]);
    // Avisa al construir, sin mostrar el valor.
    if (entorno[variable] && !precio)
      console.warn(`${variable} está mal escrita: eso sale sin precio. Use solo números.`);
    return [que, precio];
  });
  return Object.fromEntries(pares) as Precios;
}

/** El más bajo de los cuatro tipos de página, para el menú. */
export function menor(precios: Precios) {
  const numero = (precio: string) => Number(precio.replace(/\D/g, ""));
  return [precios.conozcan, precios.catalogo, precios.reservas, precios.tienda]
    .filter((precio) => precio !== undefined)
    .sort((a, b) => numero(a) - numero(b))[0];
}

export const precios = leerPrecios(import.meta.env);
