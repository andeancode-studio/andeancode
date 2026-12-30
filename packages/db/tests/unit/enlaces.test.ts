import { beforeEach, describe, expect, it } from "vitest";
import {
  conectar,
  consultarHoy,
  crearEmpresa,
  crearEnlace,
  desactivarEnlace,
  guardarEvento,
  identificarSocio,
  obtenerEmpresa,
  type Base,
} from "../../src/index.ts";
import { auditoria } from "../../src/esquema/index.ts";
import { crearD1EnMemoria } from "../../src/pruebas/d1-memoria.ts";

const ahora = new Date("2027-01-12T15:00:00Z");
const despues = (minutos: number) => new Date(ahora.getTime() + minutos * 60_000);
let base: Base;
let socioId: string;
let empresaId: string;

beforeEach(async () => {
  base = conectar(crearD1EnMemoria().enlace);
  socioId = (await identificarSocio(base, "socio@ejemplo.com", ahora)).id;
  empresaId = await crearEmpresa(base, socioId, { nombre: "Panadería de prueba" }, ahora);
});

const visita = (ref: string, minutos: number) =>
  guardarEvento(base, { tipo: "visita_demo", demo: "nacar", ref, ruta: "/" }, despues(minutos));

describe("enlaces ?r=", () => {
  it("crea el enlace con auditoría y cuenta sus visitas en la ficha", async () => {
    const enlace = await crearEnlace(
      base,
      socioId,
      { empresaId, demo: "nacar", codigo: () => "panaderia-a9a9" },
      ahora,
    );
    await visita("panaderia-a9a9", 1);
    await visita("panaderia-a9a9", 5);
    await visita("otro-codigo", 6);
    const [fila] = (await obtenerEmpresa(base, empresaId))?.enlaces ?? [];
    expect(fila).toMatchObject({ id: enlace.id, codigo: "panaderia-a9a9", visitas: 2 });
    expect(fila?.ultimaVisita).toEqual(despues(5));
    const registro = (await base.select().from(auditoria)).at(-1);
    expect(registro).toMatchObject({ accion: "crear", tabla: "enlaces_demo" });
  });

  it("prueba otro código si el primero ya existe", async () => {
    await crearEnlace(base, socioId, { empresaId, demo: null, codigo: () => "repetido" }, ahora);
    const codigos = ["repetido", "nuevo-b2c3"];
    const enlace = await crearEnlace(
      base,
      socioId,
      { empresaId, demo: "musgo", codigo: () => codigos.shift()! },
      ahora,
    );
    expect(enlace.codigo).toBe("nuevo-b2c3");
  });

  it("deja de contar visitas desde que se desactiva, también en Hoy", async () => {
    const enlace = await crearEnlace(
      base,
      socioId,
      { empresaId, demo: "nacar", codigo: () => "panaderia-a9a9" },
      ahora,
    );
    await visita("panaderia-a9a9", 1);
    expect(await desactivarEnlace(base, socioId, empresaId, enlace.id, despues(2))).toBe(true);
    expect(await desactivarEnlace(base, socioId, empresaId, enlace.id, despues(3))).toBe(false);
    await visita("panaderia-a9a9", 4);
    const [fila] = (await obtenerEmpresa(base, empresaId))?.enlaces ?? [];
    expect(fila).toMatchObject({ visitas: 1, desactivadoEn: despues(2) });
    const { visitas } = await consultarHoy(base, { finDelDia: despues(60), visitasDesde: ahora });
    expect(visitas).toEqual([
      expect.objectContaining({ empresaId, visitas: 1, ultima: despues(1) }),
    ]);
  });

  it("no desactiva el enlace de otra empresa", async () => {
    const otra = await crearEmpresa(base, socioId, { nombre: "Otra" }, ahora);
    const enlace = await crearEnlace(
      base,
      socioId,
      { empresaId: otra, demo: null, codigo: () => "otra-a9a9" },
      ahora,
    );
    expect(await desactivarEnlace(base, socioId, empresaId, enlace.id, ahora)).toBe(false);
  });
});
