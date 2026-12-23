import { integer, text } from "drizzle-orm/sqlite-core";
import { ulid } from "ulid";

/** Columnas que usan todas las tablas (D-004). Los nombres de columna van en snake_case. */

/** Llave primaria ULID: única sin coordinar y ordenable por fecha de creación. */
export const columnaId = () =>
  text("id")
    .primaryKey()
    .$defaultFn(() => ulid());

/** Pesos colombianos enteros, sin centavos. */
export const columnaPesos = (nombre: string) => integer(nombre);

/** Instante en UTC, guardado en milisegundos. Se muestra con `formatearFecha`. */
export const columnaFecha = (nombre: string) => integer(nombre, { mode: "timestamp_ms" });

const fechaBogota = new Intl.DateTimeFormat("es-CO", {
  timeZone: "America/Bogota",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

const pesos = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export const formatearFecha = (fecha: Date) => fechaBogota.format(fecha);

export function formatearPesos(valor: number): string {
  if (!Number.isSafeInteger(valor)) throw new RangeError("Los pesos se guardan como enteros.");
  return pesos.format(valor);
}
