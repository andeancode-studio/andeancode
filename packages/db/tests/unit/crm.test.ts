import { beforeEach, describe, expect, it } from "vitest";
import {
  actualizarEmpresa,
  agregarContacto,
  cambiarEstadoSolicitud,
  conectar,
  convertirSolicitud,
  crearEmpresa,
  identificarSocio,
  listarEmpresas,
  listarSolicitudes,
  obtenerEmpresa,
  obtenerSolicitud,
  registrarActividad,
  obtenerContacto,
  revisarSupresionDeContacto,
  suprimirContacto,
  suprimirEmpresa,
  suprimirSolicitud,
  type Base,
} from "../../src/index.ts";
import { auditoria, enlacesDemo, solicitudes } from "../../src/esquema/index.ts";
import { crearD1EnMemoria } from "../../src/pruebas/d1-memoria.ts";

const ahora = new Date("2027-01-12T15:00:00Z");
let base: Base;
let socioId: string;

beforeEach(async () => {
  base = conectar(crearD1EnMemoria().enlace);
  socioId = (await identificarSocio(base, "socio@ejemplo.com", ahora)).id;
  await base.insert(solicitudes).values({
    id: "S1",
    nombre: "Persona Inventada",
    negocio: "Panadería de prueba",
    whatsapp: "+573001234567",
    municipio: "La Ceja",
    servicio: "pagina_web",
    mensaje: "Quiero una página.",
    paginaOrigen: "/contacto/",
    autorizaDatosEn: ahora,
    recibidaEn: ahora,
  });
});

const solicitud = async () => (await obtenerSolicitud(base, "S1"))!;

describe("bandeja de solicitudes", () => {
  it("filtra por estado y cambia el estado con auditoría", async () => {
    expect(await listarSolicitudes(base, "nueva")).toHaveLength(1);
    await cambiarEstadoSolicitud(base, socioId, await solicitud(), "revisada", ahora);
    expect(await listarSolicitudes(base, "nueva")).toHaveLength(0);
    expect((await solicitud()).estado).toBe("revisada");
    const registros = await base.select().from(auditoria);
    expect(registros.at(-1)).toMatchObject({
      tabla: "solicitudes",
      antes: { estado: "nueva" },
      despues: { estado: "revisada" },
    });
  });

  it("convierte una solicitud en empresa y contacto, con la fecha de autorización", async () => {
    const empresaId = await convertirSolicitud(base, socioId, await solicitud(), ahora);
    const ficha = await obtenerEmpresa(base, empresaId);
    expect(ficha?.empresa).toMatchObject({ nombre: "Panadería de prueba", municipio: "La Ceja" });
    expect(ficha?.contactos).toEqual([
      expect.objectContaining({ nombre: "Persona Inventada", autorizaDatosEn: ahora }),
    ]);
    expect(await solicitud()).toMatchObject({ estado: "convertida", empresaId });
  });
});

describe("doble clic al convertir (D-029)", () => {
  it("dos conversiones a la vez crean una sola empresa y un solo contacto", async () => {
    const [a, b] = await Promise.all([
      convertirSolicitud(base, socioId, await solicitud(), ahora),
      convertirSolicitud(base, socioId, await solicitud(), ahora),
    ]);
    expect(a).toBe(b);
    expect(await listarEmpresas(base)).toHaveLength(1);
    expect((await obtenerEmpresa(base, a))?.contactos).toHaveLength(1);
    const creadas = (await base.select().from(auditoria)).filter((r) => r.accion === "crear");
    // El socio, la empresa y el contacto: el batch que perdió no dejó auditoría.
    expect(creadas.map((r) => r.tabla).sort()).toEqual(["contactos", "empresas", "socios"]);
  });
});

describe("empresas", () => {
  it("un cambio de etapa queda en la bitácora y en la auditoría", async () => {
    const id = await crearEmpresa(base, socioId, { nombre: "Café de prueba" }, ahora);
    const { empresa } = (await obtenerEmpresa(base, id))!;
    await actualizarEmpresa(base, socioId, empresa, { etapa: "contactado" }, ahora);
    const ficha = (await obtenerEmpresa(base, id))!;
    expect(ficha.empresa.etapa).toBe("contactado");
    expect(ficha.actividades).toEqual([
      expect.objectContaining({ tipo: "cambio_etapa", resumen: "De nuevo a contactado." }),
    ]);
    expect(await listarEmpresas(base, "contactado")).toHaveLength(1);
  });

  it("sin cambios reales no escribe nada", async () => {
    const id = await crearEmpresa(base, socioId, { nombre: "Café de prueba" }, ahora);
    const antes = (await base.select().from(auditoria)).length;
    const { empresa } = (await obtenerEmpresa(base, id))!;
    await actualizarEmpresa(base, socioId, empresa, { nombre: "Café de prueba" }, ahora);
    expect(await base.select().from(auditoria)).toHaveLength(antes);
  });
});

describe("supresión (Ley 1581, D-026)", () => {
  it("borra la empresa, sus personas y solicitudes, y deja la auditoría solo con ids", async () => {
    const id = await convertirSolicitud(base, socioId, await solicitud(), ahora);
    await agregarContacto(base, socioId, id, {
      nombre: "Otra Persona",
      correo: "otra@ejemplo.com",
    });
    await registrarActividad(base, socioId, id, {
      tipo: "llamada",
      resumen: "Llamada a Otra Persona.",
      ocurridaEn: ahora,
    });
    await base.insert(enlacesDemo).values({ id: "L1", codigo: "panaderia", empresaId: id });
    const otra = await crearEmpresa(base, socioId, { nombre: "Empresa que se queda" }, ahora);

    await suprimirEmpresa(base, socioId, id, ahora);

    expect(await obtenerEmpresa(base, id)).toBeUndefined();
    expect(await obtenerSolicitud(base, "S1")).toBeUndefined();
    const registros = await base.select().from(auditoria);
    const texto = JSON.stringify(registros);
    expect(texto).not.toContain("Persona Inventada");
    expect(texto).not.toContain("otra@ejemplo.com");
    expect(texto).not.toContain("Panadería de prueba");
    expect(registros.at(-1)).toMatchObject({ accion: "borrar", registroId: id, antes: null });
    // Lo de otras empresas no se toca.
    expect(texto).toContain("Empresa que se queda");
    expect(await obtenerEmpresa(base, otra)).toBeDefined();
  });
});

describe("supresión de una sola persona o solicitud (Ley 1581)", () => {
  it("borra el contacto y su solicitud de origen, y deja la empresa y a los demás", async () => {
    const empresaId = await convertirSolicitud(base, socioId, await solicitud(), ahora);
    await agregarContacto(base, socioId, empresaId, { nombre: "Otra Persona Inventada" }, ahora);
    const [persona, otra] = (await obtenerEmpresa(base, empresaId))!.contactos;
    await suprimirContacto(base, socioId, persona!, ahora);

    const ficha = await obtenerEmpresa(base, empresaId);
    expect(ficha?.contactos.map((c) => c.id)).toEqual([otra!.id]);
    expect(await obtenerSolicitud(base, "S1")).toBeUndefined();
    expect(await obtenerContacto(base, persona!.id)).toBeUndefined();

    const registros = await base.select().from(auditoria);
    const suyos = registros.filter((r) => [persona!.id, "S1"].includes(r.registroId));
    expect(suyos.length).toBeGreaterThan(0);
    for (const r of suyos) expect([r.antes, r.despues]).toEqual([null, null]);
    expect(JSON.stringify(registros)).not.toContain('"nombre":"Persona Inventada"');
    expect(JSON.stringify(registros)).not.toContain("+573001234567");
    expect(registros.at(-1)).toMatchObject({ accion: "borrar", tabla: "contactos" });
  });

  it("borra también sus solicitudes sin convertir y avisa de las de otras empresas", async () => {
    const empresaId = await convertirSolicitud(base, socioId, await solicitud(), ahora);
    const otra = (n: string, datos: Partial<typeof solicitudes.$inferInsert>) =>
      base.insert(solicitudes).values({
        id: n,
        nombre: "Persona Inventada",
        negocio: "Otro negocio inventado",
        municipio: "La Ceja",
        servicio: "otro",
        mensaje: "Otra solicitud inventada.",
        paginaOrigen: "/contacto/",
        autorizaDatosEn: ahora,
        recibidaEn: ahora,
        ...datos,
      });
    await otra("S2", { whatsapp: "+573001234567" });
    await otra("S3", { correo: "otra@ejemplo.com", whatsapp: "+573009999999" });
    const ajena = await crearEmpresa(base, socioId, { nombre: "Empresa ajena" }, ahora);
    await otra("S4", { whatsapp: "+573001234567", empresaId: ajena, estado: "convertida" });
    await agregarContacto(base, socioId, ajena, { nombre: "Igual", whatsapp: "+573001234567" });

    const persona = (await obtenerEmpresa(base, empresaId))!.contactos[0]!;
    const revision = await revisarSupresionDeContacto(base, persona);
    expect(revision.solicitudes.map((s) => s.id).sort()).toEqual(["S1", "S2"]);
    expect(revision.enOtrasEmpresas).toBe(2);

    await suprimirContacto(base, socioId, persona, ahora);
    expect(await obtenerSolicitud(base, "S1")).toBeUndefined();
    expect(await obtenerSolicitud(base, "S2")).toBeUndefined();
    expect(await obtenerSolicitud(base, "S3")).toBeDefined();
    expect(await obtenerSolicitud(base, "S4")).toBeDefined();
  });

  it("no toca las solicitudes de otras personas de la empresa", async () => {
    const empresaId = await convertirSolicitud(base, socioId, await solicitud(), ahora);
    await agregarContacto(base, socioId, empresaId, { nombre: "Sin Datos" }, ahora);
    const sinDatos = (await obtenerEmpresa(base, empresaId))!.contactos[1]!;
    await suprimirContacto(base, socioId, sinDatos, ahora);
    expect(await obtenerSolicitud(base, "S1")).toBeDefined();
  });

  it("borra una solicitud sin convertir y limpia la auditoría", async () => {
    await cambiarEstadoSolicitud(base, socioId, await solicitud(), "revisada", ahora);
    await suprimirSolicitud(base, socioId, "S1", ahora);
    expect(await obtenerSolicitud(base, "S1")).toBeUndefined();
    const suyos = (await base.select().from(auditoria)).filter((r) => r.registroId === "S1");
    expect(suyos.map((r) => [r.accion, r.antes, r.despues])).toEqual([
      ["actualizar", null, null],
      ["borrar", null, null],
    ]);
  });

  it("borra una solicitud convertida y la empresa queda sin origen", async () => {
    const empresaId = await convertirSolicitud(base, socioId, await solicitud(), ahora);
    await suprimirSolicitud(base, socioId, "S1", ahora);
    const ficha = await obtenerEmpresa(base, empresaId);
    expect(ficha?.empresa.solicitudOrigenId).toBeNull();
    expect(ficha?.contactos).toHaveLength(1);
  });
});
