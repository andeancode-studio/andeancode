import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { generateSQLiteDrizzleJson, generateSQLiteMigration } from "drizzle-kit/api";
import { beforeEach, describe, expect, it } from "vitest";
import * as esquema from "../../src/esquema/index.ts";

const carpeta = new URL("../../migraciones/", import.meta.url);
const migraciones = readdirSync(carpeta)
  .filter((archivo) => archivo.endsWith(".sql"))
  .sort();

/** Aplica las migraciones en SQLite en memoria, con llaves foráneas activas como en D1. */
function crearBase() {
  const base = new DatabaseSync(":memory:");
  base.exec("PRAGMA foreign_keys = ON;");
  for (const archivo of migraciones) {
    base.exec(
      readFileSync(new URL(archivo, carpeta), "utf8").replaceAll("--> statement-breakpoint", ""),
    );
  }
  return base;
}

const ahora = Date.UTC(2027, 0, 12, 14);
let base: DatabaseSync;

const insertar = (tabla: string, fila: Record<string, string | number | null>) => {
  const columnas = Object.keys(fila);
  base
    .prepare(
      `insert into ${tabla} (${columnas.join(", ")}) values (${columnas.map(() => "?").join(", ")})`,
    )
    .run(...Object.values(fila));
};

const empresa = (id = "E1", etapa = "nuevo") =>
  insertar("empresas", {
    id,
    nombre: "Panadería de prueba",
    etapa,
    creada_en: ahora,
    actualizada_en: ahora,
  });

const solicitud = (cambios: Record<string, string | number | null> = {}) =>
  insertar("solicitudes", {
    id: "S1",
    nombre: "Persona Inventada",
    negocio: "Negocio de prueba",
    correo: "prueba@ejemplo.com",
    whatsapp: null,
    municipio: "Rionegro",
    servicio: "pagina_web",
    mensaje: "Quiero una página para mi negocio.",
    pagina_origen: "/contacto/",
    autoriza_datos_en: ahora,
    recibida_en: ahora,
    ...cambios,
  });

beforeEach(() => {
  base = crearBase();
});

describe("esquema del MVP (P1)", () => {
  it("crea las 8 tablas del plan", () => {
    const tablas = base
      .prepare("select name from sqlite_master where type = 'table' order by name")
      .all()
      .map((fila) => fila["name"]);
    expect(tablas).toEqual([
      "actividades",
      "auditoria",
      "contactos",
      "empresas",
      "enlaces_demo",
      "eventos",
      "socios",
      "solicitudes",
    ]);
  });

  it("las migraciones están al día con el esquema", async () => {
    const instantanea = JSON.parse(
      readFileSync(
        new URL(`meta/${migraciones.at(-1)!.slice(0, 4)}_snapshot.json`, carpeta),
        "utf8",
      ),
    );
    const actual = await generateSQLiteDrizzleJson(esquema);
    expect(await generateSQLiteMigration(instantanea, actual)).toEqual([]);
  });

  it("ninguna migración recrea o borra una tabla con hijas en cascada (D-026)", () => {
    // D1 no respeta PRAGMA foreign_keys=OFF: recrear `empresas` borra sus contactos,
    // actividades y enlaces. drizzle-kit recrea con `__new_<tabla>` y luego DROP TABLE.
    const peligrosa = /(drop\s+table|__new_)\W*(empresas|contactos|socios)\b/i;
    expect(peligrosa.test("CREATE TABLE `__new_empresas` (")).toBe(true);
    expect(peligrosa.test("DROP TABLE `contactos`;")).toBe(true);
    for (const archivo of migraciones) {
      const sql = readFileSync(new URL(archivo, carpeta), "utf8");
      expect(peligrosa.test(sql), `${archivo} recrea una tabla con hijas`).toBe(false);
    }
  });

  it("la base rechaza servicios y tipos que no existen", () => {
    expect(() => solicitud({ servicio: "logo" })).toThrow(/CHECK/);
    expect(() =>
      insertar("eventos", { id: "V1", tipo: "clic", ruta: "/", ocurrido_en: ahora }),
    ).toThrow(/CHECK/);
  });

  it("una solicitud necesita correo o WhatsApp y la autorización de datos", () => {
    expect(() => solicitud({ correo: null })).toThrow(/CHECK/);
    expect(() => solicitud({ autoriza_datos_en: null })).toThrow(/NOT NULL/);
    solicitud({ correo: null, whatsapp: "+573001234567" });
    expect(base.prepare("select estado from solicitudes").get()).toEqual({ estado: "nueva" });
  });

  it("una visita a una demo debe decir cuál", () => {
    expect(() =>
      insertar("eventos", { id: "V1", tipo: "visita_demo", ruta: "/", ocurrido_en: ahora }),
    ).toThrow(/CHECK/);
    insertar("eventos", { id: "V2", tipo: "clic_whatsapp", ruta: "/", ocurrido_en: ahora });
  });

  it("los códigos ?r= son únicos y en minúsculas", () => {
    empresa();
    const enlace = (id: string, codigo: string) =>
      insertar("enlaces_demo", { id, codigo, empresa_id: "E1", demo: "musgo", creado_en: ahora });
    enlace("L1", "panaderia-centro");
    expect(() => enlace("L2", "panaderia-centro")).toThrow(/UNIQUE/);
    expect(() => enlace("L3", "Panaderia")).toThrow(/CHECK/);
  });

  it("borrar una empresa borra sus contactos, actividades y enlaces, y suelta sus solicitudes", () => {
    empresa();
    insertar("contactos", {
      id: "C1",
      empresa_id: "E1",
      nombre: "Contacto Inventado",
      creado_en: ahora,
    });
    insertar("actividades", {
      id: "A1",
      empresa_id: "E1",
      contacto_id: "C1",
      tipo: "llamada",
      resumen: "Primera llamada.",
      ocurrida_en: ahora,
      creada_en: ahora,
    });
    insertar("enlaces_demo", { id: "L1", codigo: "abc", empresa_id: "E1", creado_en: ahora });
    solicitud({ empresa_id: "E1", estado: "convertida" });

    base.exec("delete from empresas where id = 'E1'");
    for (const tabla of ["contactos", "actividades", "enlaces_demo"]) {
      expect(base.prepare(`select count(*) as n from ${tabla}`).get()).toEqual({ n: 0 });
    }
    expect(base.prepare("select empresa_id from solicitudes").get()).toEqual({ empresa_id: null });
  });

  it("no deja enlazar con una empresa o un socio que no existen", () => {
    expect(() =>
      insertar("contactos", {
        id: "C1",
        empresa_id: "NO",
        nombre: "Contacto Inventado",
        creado_en: ahora,
      }),
    ).toThrow(/FOREIGN KEY/);
    expect(() =>
      insertar("auditoria", {
        id: "U1",
        socio_id: "NO",
        accion: "crear",
        tabla: "empresas",
        registro_id: "E1",
        ocurrida_en: ahora,
      }),
    ).toThrow(/FOREIGN KEY/);
  });
});
