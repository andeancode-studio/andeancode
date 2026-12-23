import { DEMOS } from "@andeancode/contracts";
import { ETAPAS } from "@andeancode/dominio";
import { sql } from "drizzle-orm";
import { check, index, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { columnaFecha, columnaId } from "../convenciones.ts";
import { columnaCreacion, enLista } from "./comun.ts";
import { socios } from "./sistema.ts";

/**
 * Un negocio, de prospecto a cliente. La etapa y su regla de cambio viven en packages/dominio
 * (D-016). Sin CHECK a propósito (D-026): agregar una etapa cambiaría el CHECK, drizzle-kit
 * recrearía la tabla y D1 borraría en cascada contactos, actividades y enlaces.
 */
export const empresas = sqliteTable(
  "empresas",
  {
    id: columnaId(),
    nombre: text("nombre").notNull(),
    municipio: text("municipio"),
    sector: text("sector"),
    etapa: text("etapa", { enum: ETAPAS }).notNull().default("nuevo"),
    responsableId: text("responsable_id").references(() => socios.id),
    /** Lo siguiente que hay que hacer y cuándo: alimenta la pantalla Hoy (P3). */
    proximoPaso: text("proximo_paso"),
    proximoPasoEn: columnaFecha("proximo_paso_en"),
    notas: text("notas"),
    /**
     * La solicitud de la que nació, si nació de una. Única: dos conversiones a la vez (un doble
     * clic) no pueden crear dos empresas con los datos de la misma persona (D-029).
     */
    solicitudOrigenId: text("solicitud_origen_id").unique(),
    creadaEn: columnaCreacion("creada_en"),
    actualizadaEn: columnaFecha("actualizada_en")
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (tabla) => [
    index("empresas_etapa_idx").on(tabla.etapa),
    index("empresas_proximo_paso").on(tabla.proximoPasoEn),
  ],
);

/** Personas de una empresa. Si se borra la empresa, se borran sus contactos (Ley 1581). */
export const contactos = sqliteTable(
  "contactos",
  {
    id: columnaId(),
    empresaId: text("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    nombre: text("nombre").notNull(),
    cargo: text("cargo"),
    correo: text("correo"),
    whatsapp: text("whatsapp"),
    /** Cuándo autorizó el tratamiento de sus datos; vacío si no consta (Ley 1581). */
    autorizaDatosEn: columnaFecha("autoriza_datos_en"),
    creadoEn: columnaCreacion("creado_en"),
  },
  (tabla) => [index("contactos_empresa").on(tabla.empresaId)],
);

export const TIPOS_ACTIVIDAD = [
  "llamada",
  "whatsapp",
  "correo",
  "visita",
  "reunion",
  "nota",
  "cambio_etapa",
] as const;

/** Bitácora de cada empresa. Sin socio, la registró el sistema. */
export const actividades = sqliteTable(
  "actividades",
  {
    id: columnaId(),
    empresaId: text("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    contactoId: text("contacto_id").references(() => contactos.id, { onDelete: "set null" }),
    socioId: text("socio_id").references(() => socios.id),
    tipo: text("tipo", { enum: TIPOS_ACTIVIDAD }).notNull(),
    resumen: text("resumen").notNull(),
    ocurridaEn: columnaFecha("ocurrida_en").notNull(),
    creadaEn: columnaCreacion("creada_en"),
  },
  (tabla) => [
    check("actividades_tipo", enLista(tabla.tipo, TIPOS_ACTIVIDAD)),
    index("actividades_empresa").on(tabla.empresaId, tabla.ocurridaEn),
  ],
);

/**
 * Enlaces `?r=` que se entregan a cada prospecto (P5). Sin demo, el enlace lleva a la página.
 * Un enlace desactivado sigue existiendo para no perder las visitas que ya trajo.
 */
export const enlacesDemo = sqliteTable(
  "enlaces_demo",
  {
    id: columnaId(),
    codigo: text("codigo").notNull().unique(),
    empresaId: text("empresa_id")
      .notNull()
      .references(() => empresas.id, { onDelete: "cascade" }),
    demo: text("demo", { enum: DEMOS }),
    creadoPor: text("creado_por").references(() => socios.id),
    creadoEn: columnaCreacion("creado_en"),
    desactivadoEn: columnaFecha("desactivado_en"),
  },
  (tabla) => [
    check("enlaces_demo_demo", sql`${tabla.demo} is null or ${enLista(tabla.demo, DEMOS)}`),
    check("enlaces_demo_codigo", sql`${tabla.codigo} = lower(${tabla.codigo})`),
    index("enlaces_demo_empresa").on(tabla.empresaId),
  ],
);
