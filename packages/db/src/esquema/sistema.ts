import { check, index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { columnaFecha, columnaId } from "../convenciones.ts";
import { columnaCreacion, enLista } from "./comun.ts";

/** Los dos socios. Access decide quién entra (D-005); esta tabla da nombre a cada correo. */
export const socios = sqliteTable("socios", {
  id: columnaId(),
  correo: text("correo").notNull().unique(),
  nombre: text("nombre").notNull(),
  activo: integer("activo", { mode: "boolean" }).notNull().default(true),
  creadoEn: columnaCreacion("creado_en"),
});

export const ACCIONES_AUDITORIA = ["crear", "actualizar", "borrar"] as const;

/**
 * Cada cambio hecho desde el panel, en el mismo `batch` que el cambio (D-003). Sin socio, el
 * cambio lo hizo el sistema (por ejemplo, la captura). `antes` y `despues` guardan solo los campos
 * que cambiaron, en JSON; al borrar datos de una persona (Ley 1581) se guardan solo los ids.
 */
export const auditoria = sqliteTable(
  "auditoria",
  {
    id: columnaId(),
    socioId: text("socio_id").references(() => socios.id),
    accion: text("accion", { enum: ACCIONES_AUDITORIA }).notNull(),
    tabla: text("tabla").notNull(),
    registroId: text("registro_id").notNull(),
    antes: text("antes", { mode: "json" }).$type<Record<string, unknown>>(),
    despues: text("despues", { mode: "json" }).$type<Record<string, unknown>>(),
    ocurridaEn: columnaFecha("ocurrida_en")
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (tabla) => [
    check("auditoria_accion", enLista(tabla.accion, ACCIONES_AUDITORIA)),
    index("auditoria_registro").on(tabla.tabla, tabla.registroId),
    index("auditoria_fecha").on(tabla.ocurridaEn),
  ],
);
