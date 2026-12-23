import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";
import {
  conAuditoria,
  conectar,
  consultarHoy,
  diferencias,
  identificarSocio,
  type Base,
} from "../../src/index.ts";
import { auditoria, empresas, enlacesDemo, eventos, solicitudes } from "../../src/esquema/index.ts";
import { crearD1EnMemoria } from "../../src/pruebas/d1-memoria.ts";

const ahora = new Date("2027-01-12T15:00:00Z");
const finDelDia = new Date("2027-01-13T05:00:00Z");
const horas = (n: number) => new Date(ahora.getTime() + n * 3_600_000);

let base: Base;
let memoria: ReturnType<typeof crearD1EnMemoria>;

beforeEach(() => {
  memoria = crearD1EnMemoria();
  base = conectar(memoria.enlace);
});

const empresa = (id: string, cambios: Partial<typeof empresas.$inferInsert> = {}) =>
  base.insert(empresas).values({ id, nombre: `Empresa ${id}`, ...cambios });

describe("socios", () => {
  it("da de alta un correo nuevo una sola vez, con su auditoría", async () => {
    const primero = await identificarSocio(base, " Socio@Ejemplo.com ", ahora);
    const segundo = await identificarSocio(base, "socio@ejemplo.com", ahora);
    expect(segundo.id).toBe(primero.id);
    expect(primero).toMatchObject({ correo: "socio@ejemplo.com", nombre: "socio", activo: true });
    const registros = await base.select().from(auditoria);
    expect(registros).toEqual([
      expect.objectContaining({ accion: "crear", tabla: "socios", registroId: primero.id }),
    ]);
  });
});

describe("auditoría en el mismo batch", () => {
  it("si el cambio falla, tampoco queda el registro", async () => {
    await empresa("E1");
    await expect(
      conAuditoria(base, empresa("E1"), {
        socioId: null,
        accion: "crear",
        tabla: "empresas",
        registroId: "E1",
      }),
    ).rejects.toThrow();
    expect(await base.select().from(auditoria)).toHaveLength(0);
  });

  it("guarda el cambio y su registro juntos", async () => {
    await empresa("E1");
    await conAuditoria(
      base,
      base.update(empresas).set({ etapa: "contactado" }).where(eq(empresas.id, "E1")),
      {
        socioId: null,
        accion: "actualizar",
        tabla: "empresas",
        registroId: "E1",
        ...diferencias(
          { etapa: "nuevo", nombre: "Empresa E1" },
          { etapa: "contactado", nombre: "Empresa E1" },
        ),
      },
    );
    const [registro] = await base.select().from(auditoria);
    expect(registro).toMatchObject({ antes: { etapa: "nuevo" }, despues: { etapa: "contactado" } });
  });
});

describe("pantalla Hoy", () => {
  it("trae solicitudes nuevas, próximos pasos que vencen hoy y visitas recientes", async () => {
    const solicitud = {
      negocio: "Negocio de prueba",
      correo: "prueba@ejemplo.com",
      municipio: "Rionegro",
      servicio: "pagina_web" as const,
      mensaje: "Quiero una página.",
      paginaOrigen: "/contacto/",
      autorizaDatosEn: ahora,
    };
    await base.insert(solicitudes).values([
      { ...solicitud, id: "S1", nombre: "Persona Uno", recibidaEn: horas(-2) },
      { ...solicitud, id: "S2", nombre: "Persona Dos", recibidaEn: horas(-1) },
      { ...solicitud, id: "S3", nombre: "Ya revisada", estado: "revisada", recibidaEn: horas(-1) },
    ]);
    await empresa("VENCIDA", { proximoPaso: "Llamar", proximoPasoEn: horas(-30) });
    await empresa("HOY", { proximoPaso: "Enviar propuesta", proximoPasoEn: horas(5) });
    await empresa("MANANA", { proximoPaso: "Visitar", proximoPasoEn: horas(20) });
    await empresa("PAUSA", { etapa: "en_pausa", proximoPaso: "Esperar", proximoPasoEn: horas(-1) });
    await base.insert(enlacesDemo).values({ id: "L1", codigo: "empresa-hoy", empresaId: "HOY" });
    const visita = { tipo: "visita_demo" as const, demo: "nacar" as const, ruta: "/" };
    await base.insert(eventos).values([
      { ...visita, id: "V1", ref: "empresa-hoy", ocurridoEn: horas(-3) },
      { ...visita, id: "V2", ref: "empresa-hoy", ocurridoEn: horas(-1) },
      { ...visita, id: "V3", ref: "empresa-hoy", ocurridoEn: horas(-24 * 30) },
      { ...visita, id: "V4", ref: "sin-enlace", ocurridoEn: horas(-1) },
    ]);

    const hoy = await consultarHoy(base, { finDelDia, visitasDesde: horas(-24 * 7) });
    expect(hoy.nuevas.map((s) => s.id)).toEqual(["S2", "S1"]);
    expect(hoy.pendientes.map((e) => e.id)).toEqual(["VENCIDA", "HOY"]);
    expect(hoy.visitas).toEqual([
      { empresaId: "HOY", nombre: "Empresa HOY", visitas: 2, ultima: horas(-1) },
    ]);
  });
});
