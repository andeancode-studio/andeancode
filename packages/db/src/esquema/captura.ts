import { DEMOS, SERVICIOS, TIPOS_EVENTO } from "@andeancode/contracts";
import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { columnaFecha, columnaId } from "../convenciones.ts";
import { columnaCreacion, enLista } from "./comun.ts";
import { empresas } from "./comercial.ts";

export const ESTADOS_SOLICITUD = ["nueva", "revisada", "convertida", "descartada"] as const;

/**
 * Lo que llega por POST /v1/solicitud (docs/CONTRATO.md), ya validado por el contrato. Al
 * convertirla en empresa (P4) se enlaza con `empresa_id`.
 */
export const solicitudes = sqliteTable(
  "solicitudes",
  {
    id: columnaId(),
    nombre: text("nombre").notNull(),
    negocio: text("negocio").notNull(),
    correo: text("correo"),
    whatsapp: text("whatsapp"),
    municipio: text("municipio").notNull(),
    servicio: text("servicio", { enum: SERVICIOS }).notNull(),
    mensaje: text("mensaje").notNull(),
    paginaOrigen: text("pagina_origen").notNull(),
    ref: text("ref"),
    /** Prueba de la autorización (Ley 1581): el formulario no se guarda sin ella. */
    autorizaDatosEn: columnaFecha("autoriza_datos_en").notNull(),
    estado: text("estado", { enum: ESTADOS_SOLICITUD }).notNull().default("nueva"),
    empresaId: text("empresa_id").references(() => empresas.id, { onDelete: "set null" }),
    recibidaEn: columnaCreacion("recibida_en"),
  },
  (tabla) => [
    check("solicitudes_servicio", enLista(tabla.servicio, SERVICIOS)),
    check("solicitudes_estado", enLista(tabla.estado, ESTADOS_SOLICITUD)),
    check("solicitudes_medio", sql`${tabla.correo} is not null or ${tabla.whatsapp} is not null`),
    index("solicitudes_bandeja").on(tabla.estado, tabla.recibidaEn),
  ],
);

/**
 * Lo que llega por POST /v1/evento. No guarda datos de la persona: solo el tipo, la ruta y el
 * código `?r=`, que se cruza con `enlaces_demo.codigo` para saber de qué empresa vino.
 */
export const eventos = sqliteTable(
  "eventos",
  {
    id: columnaId(),
    tipo: text("tipo", { enum: TIPOS_EVENTO }).notNull(),
    demo: text("demo", { enum: DEMOS }),
    ref: text("ref"),
    ruta: text("ruta").notNull(),
    ocurridoEn: columnaFecha("ocurrido_en")
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (tabla) => [
    check("eventos_tipo", enLista(tabla.tipo, TIPOS_EVENTO)),
    check("eventos_demo", sql`${tabla.demo} is null or ${enLista(tabla.demo, DEMOS)}`),
    check(
      "eventos_visita_con_demo",
      sql`${tabla.tipo} <> 'visita_demo' or ${tabla.demo} is not null`,
    ),
    index("eventos_ref").on(tabla.ref, tabla.ocurridoEn),
  ],
);
