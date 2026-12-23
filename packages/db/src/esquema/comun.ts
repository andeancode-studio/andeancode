import { sql, type SQL } from "drizzle-orm";
import type { SQLiteColumn } from "drizzle-orm/sqlite-core";
import { columnaFecha } from "../convenciones.ts";

/**
 * SQLite no tiene enums: sin este CHECK, la base aceptaría cualquier texto aunque TypeScript lo
 * impida. Los valores salen de constantes del código, nunca de lo que escribe una persona.
 */
export function enLista(columna: SQLiteColumn, valores: readonly string[]): SQL {
  const lista = valores.map((valor) => `'${valor.replaceAll("'", "''")}'`).join(", ");
  return sql`${columna} in (${sql.raw(lista)})`;
}

/** Fecha de creación que llena la aplicación al insertar. */
export const columnaCreacion = (nombre: string) =>
  columnaFecha(nombre)
    .notNull()
    .$defaultFn(() => new Date());
