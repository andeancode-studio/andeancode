import { conectar, identificarSocio } from "@andeancode/db";
import { empresas } from "@andeancode/db/esquema";
import { crearD1EnMemoria } from "@andeancode/db/pruebas";
import { describe, expect, it } from "vitest";
import { prepararHoy } from "../../src/lib/server/servicios/hoy.ts";

describe("servicio de la pantalla Hoy", () => {
  it("marca como vencido lo de días anteriores y muestra fechas en hora de Bogotá", async () => {
    const base = conectar(crearD1EnMemoria().enlace);
    // 10 a. m. del 12 de enero en Bogotá.
    const ahora = new Date("2027-01-12T15:00:00Z");
    const socio = await identificarSocio(base, "socio@ejemplo.com", ahora);
    await base.insert(empresas).values([
      {
        id: "AYER",
        nombre: "Vencida",
        proximoPaso: "Llamar",
        // 11 p. m. del 11 de enero en Bogotá.
        proximoPasoEn: new Date("2027-01-12T04:00:00Z"),
      },
      {
        id: "HOY",
        nombre: "De hoy",
        proximoPaso: "Enviar propuesta",
        proximoPasoEn: new Date("2027-01-12T22:00:00Z"),
      },
    ]);

    const hoy = await prepararHoy(base, socio, ahora);
    expect(hoy.nombre).toBe("socio");
    expect(hoy.pendientes.map(({ id, vencido }) => ({ id, vencido }))).toEqual([
      { id: "AYER", vencido: true },
      { id: "HOY", vencido: false },
    ]);
    expect(hoy.pendientes[0]?.cuando).toMatch(/^11 .*ene.*2027/);
  });
});
