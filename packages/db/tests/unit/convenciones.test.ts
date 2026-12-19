import { getTableColumns } from "drizzle-orm";
import { sqliteTable } from "drizzle-orm/sqlite-core";
import { describe, expect, it } from "vitest";
import {
  columnaFecha,
  columnaId,
  columnaPesos,
  formatearFecha,
  formatearPesos,
} from "../../src/index.ts";

const tabla = sqliteTable("prueba", {
  id: columnaId(),
  valor: columnaPesos("valor"),
  creadaEn: columnaFecha("creada_en"),
});

describe("convenciones de la base", () => {
  it("genera ids ULID y guarda pesos y fechas como enteros", () => {
    const { id, valor, creadaEn } = getTableColumns(tabla);
    expect(id.primary).toBe(true);
    expect(id.defaultFn?.()).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/);
    expect(valor.getSQLType()).toBe("integer");
    expect(creadaEn.mapToDriverValue(new Date(1000))).toBe(1000);
  });

  it("muestra las fechas UTC en hora de Bogotá", () => {
    // 02:30 UTC del 12 de enero son las 21:30 del 11 en Bogotá.
    expect(formatearFecha(new Date("2027-01-12T02:30:00Z"))).toMatch(/^11 .*ene.*2027.*9:30/);
  });

  it("muestra pesos sin centavos y rechaza decimales", () => {
    expect(formatearPesos(1_234_567)).toMatch(/1\.234\.567$/);
    expect(() => formatearPesos(0.5)).toThrow(RangeError);
  });
});
