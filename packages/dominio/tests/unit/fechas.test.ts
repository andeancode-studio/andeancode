import { describe, expect, it } from "vitest";
import { finDelDiaBogota, haceDias, inicioDelDiaBogota } from "../../src/index.ts";

describe("días en hora de Bogotá", () => {
  it("el día termina a la medianoche de Bogotá, que son las 5 a. m. UTC", () => {
    // 10 p. m. del 11 de enero en Bogotá: ya es 12 en UTC, pero sigue siendo 11 aquí.
    const noche = new Date("2027-01-12T03:00:00Z");
    expect(finDelDiaBogota(noche).toISOString()).toBe("2027-01-12T05:00:00.000Z");
    expect(inicioDelDiaBogota(noche).toISOString()).toBe("2027-01-11T05:00:00.000Z");
  });

  it("la medianoche exacta pertenece al día que empieza", () => {
    const medianoche = new Date("2027-01-12T05:00:00Z");
    expect(finDelDiaBogota(medianoche).toISOString()).toBe("2027-01-13T05:00:00.000Z");
  });

  it("resta días completos", () => {
    expect(haceDias(new Date("2027-01-12T05:00:00Z"), 7).toISOString()).toBe(
      "2027-01-05T05:00:00.000Z",
    );
  });
});

describe("hora de Bogotá en formularios", async () => {
  const { aHoraBogota, desdeHoraBogota } = await import("../../src/index.ts");

  it("convierte ida y vuelta", () => {
    const fecha = desdeHoraBogota("2027-01-12T10:30");
    expect(fecha?.toISOString()).toBe("2027-01-12T15:30:00.000Z");
    expect(aHoraBogota(fecha!)).toBe("2027-01-12T10:30");
  });

  it("rechaza textos que no son fechas", () => {
    expect(desdeHoraBogota("")).toBeNull();
    expect(desdeHoraBogota("mañana")).toBeNull();
    expect(desdeHoraBogota("2027-13-45T99:99")).toBeNull();
  });
});
