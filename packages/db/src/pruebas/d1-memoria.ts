import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";

/**
 * D1 en memoria sobre SQLite de Node, solo para pruebas: `@cloudflare/vitest-pool-workers` todavía
 * no acepta Vitest 5 (docs/STACK.md). Cubre lo que usa Drizzle: prepare, bind, run, all, raw,
 * first y batch. Aplica las migraciones reales, con llaves foráneas activas como en D1.
 */
class Sentencia {
  private readonly base: DatabaseSync;
  private readonly consulta: string;
  private readonly valores: SQLInputValue[];

  constructor(base: DatabaseSync, consulta: string, valores: SQLInputValue[] = []) {
    this.base = base;
    this.consulta = consulta;
    this.valores = valores;
  }

  bind(...valores: unknown[]) {
    const convertidos = valores.map((valor) =>
      typeof valor === "boolean" ? Number(valor) : (valor ?? null),
    ) as SQLInputValue[];
    return new Sentencia(this.base, this.consulta, convertidos);
  }

  private filas() {
    return this.base.prepare(this.consulta).all(...this.valores) as Record<string, unknown>[];
  }

  async all() {
    return { results: this.filas(), success: true, meta: {} };
  }

  async raw() {
    return this.filas().map((fila) => Object.values(fila));
  }

  async first(columna?: string) {
    const fila = this.filas()[0] ?? null;
    return columna && fila ? fila[columna] : fila;
  }

  async run() {
    const { changes, lastInsertRowid } = this.base.prepare(this.consulta).run(...this.valores);
    return {
      results: [],
      success: true,
      meta: { changes: Number(changes), last_row_id: Number(lastInsertRowid) },
    };
  }
}

const carpetaMigraciones = new URL("../../migraciones/", import.meta.url);

export function crearD1EnMemoria() {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec("PRAGMA foreign_keys = ON;");
  for (const archivo of readdirSync(carpetaMigraciones)
    .filter((a) => a.endsWith(".sql"))
    .sort()) {
    const sql = readFileSync(new URL(archivo, carpetaMigraciones), "utf8");
    sqlite.exec(sql.replaceAll("--> statement-breakpoint", ""));
  }

  const enlace = {
    prepare: (consulta: string) => new Sentencia(sqlite, consulta),
    async batch(sentencias: Sentencia[]) {
      sqlite.exec("BEGIN");
      try {
        const resultados = [];
        for (const sentencia of sentencias) resultados.push(await sentencia.all());
        sqlite.exec("COMMIT");
        return resultados;
      } catch (error) {
        sqlite.exec("ROLLBACK");
        throw error;
      }
    },
  };
  return { enlace, sqlite };
}
