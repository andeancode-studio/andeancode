import { conectar, identificarSocio, obtenerEmpresa, type Base, type Socio } from "@andeancode/db";
import { crearD1EnMemoria } from "@andeancode/db/pruebas";
import { beforeEach, describe, expect, it } from "vitest";
import {
  cambiarEtapa,
  fichaEmpresa,
  fijarProximoPaso,
  nuevaActividad,
  nuevaEmpresa,
  nuevoContacto,
  suprimir,
  suprimirPersona,
} from "../../src/lib/server/servicios/crm.ts";

const formulario = (datos: Record<string, string>) => {
  const form = new FormData();
  for (const [campo, valor] of Object.entries(datos)) form.append(campo, valor);
  return form;
};

let base: Base;
let socio: Socio;
let id: string;

beforeEach(async () => {
  base = conectar(crearD1EnMemoria().enlace);
  socio = await identificarSocio(base, "socio@ejemplo.com");
  const creada = await nuevaEmpresa(
    base,
    socio,
    formulario({ nombre: "Café de prueba", municipio: "" }),
  );
  if (!creada.ok || !creada.id) throw new Error("no se creó la empresa");
  id = creada.id;
});

describe("servicios del CRM", () => {
  it("pide el nombre de la empresa y guarda vacíos como nulos", async () => {
    const sinNombre = await nuevaEmpresa(base, socio, formulario({ nombre: " " }));
    expect(sinNombre).toMatchObject({ ok: false, errores: { nombre: [expect.any(String)] } });
    expect((await obtenerEmpresa(base, id))?.empresa.municipio).toBeNull();
  });

  it("solo deja avanzar de etapa (D-016 y D-022) y ofrece las etapas posibles", async () => {
    expect(await cambiarEtapa(base, socio, id, formulario({ etapa: "reunion" }))).toEqual({
      ok: true,
    });
    const atras = await cambiarEtapa(base, socio, id, formulario({ etapa: "contactado" }));
    expect(atras).toMatchObject({ ok: false, errores: { etapa: [expect.any(String)] } });
    expect((await fichaEmpresa(base, id))?.etapasPosibles).toEqual([
      "propuesta",
      "cliente",
      "en_pausa",
      "descartada",
    ]);
  });

  it("guarda el próximo paso en hora de Bogotá y lo devuelve igual", async () => {
    const datos = { proximoPaso: "Llamar", proximoPasoEn: "2027-01-12T10:30" };
    expect(await fijarProximoPaso(base, socio, id, formulario(datos))).toEqual({ ok: true });
    const ficha = await fichaEmpresa(base, id);
    expect(ficha?.empresa.proximoPasoEn?.toISOString()).toBe("2027-01-12T15:30:00.000Z");
    expect(ficha?.empresa.proximoPasoLocal).toBe("2027-01-12T10:30");
    const mala = await fijarProximoPaso(base, socio, id, formulario({ proximoPasoEn: "mañana" }));
    expect(mala).toMatchObject({ ok: false, errores: { proximoPasoEn: [expect.any(String)] } });
  });

  it("normaliza el WhatsApp y guarda la autorización solo si se marcó", async () => {
    await nuevoContacto(
      base,
      socio,
      id,
      formulario({ nombre: "Persona Inventada", whatsapp: "300 123 4567", autoriza: "on" }),
    );
    await nuevoContacto(base, socio, id, formulario({ nombre: "Otra Persona", correo: "" }));
    const [primero, segundo] = (await fichaEmpresa(base, id))?.contactos ?? [];
    expect(primero).toMatchObject({ whatsapp: "+573001234567", correo: null });
    expect(primero?.autorizaDatosEn).toBeInstanceOf(Date);
    expect(segundo?.autorizaDatosEn).toBeNull();
    const mal = await nuevoContacto(
      base,
      socio,
      id,
      formulario({ nombre: "Tercera", correo: "no-es-correo" }),
    );
    expect(mal).toMatchObject({ ok: false, errores: { correo: [expect.any(String)] } });
  });

  it("exige 10 dígitos que empiecen por 3 a un WhatsApp de Colombia", async () => {
    const corto = await nuevoContacto(
      base,
      socio,
      id,
      formulario({ nombre: "Cuarta", whatsapp: "+57 300 123 456" }),
    );
    expect(corto).toMatchObject({ ok: false, errores: { whatsapp: [expect.any(String)] } });
    const fijo = await nuevoContacto(
      base,
      socio,
      id,
      formulario({ nombre: "Quinta", whatsapp: "+57 604 123 4567" }),
    );
    expect(fijo).toMatchObject({ ok: false, errores: { whatsapp: [expect.any(String)] } });
    const extranjero = await nuevoContacto(
      base,
      socio,
      id,
      formulario({ nombre: "Sexta", whatsapp: "+1 415 555 0100" }),
    );
    expect(extranjero).toEqual({ ok: true });
  });

  it("no deja registrar a mano un cambio de etapa", async () => {
    const resultado = await nuevaActividad(
      base,
      socio,
      id,
      formulario({ tipo: "cambio_etapa", resumen: "Inventado" }),
    );
    expect(resultado).toMatchObject({ ok: false, errores: { tipo: [expect.any(String)] } });
  });

  it("suprime solo si se escribe el nombre exacto", async () => {
    const mal = await suprimir(base, socio, id, formulario({ confirmacion: "cafe" }));
    expect(mal.ok).toBe(false);
    expect(await obtenerEmpresa(base, id)).toBeDefined();
    expect(await suprimir(base, socio, id, formulario({ confirmacion: "Café de prueba" }))).toEqual(
      { ok: true },
    );
    expect(await obtenerEmpresa(base, id)).toBeUndefined();
  });
});

describe("supresión de una persona o una solicitud", () => {
  it("pide el nombre exacto de la persona y deja la empresa", async () => {
    await nuevoContacto(base, socio, id, formulario({ nombre: "Persona Inventada" }));
    const [contacto] = (await fichaEmpresa(base, id))?.contactos ?? [];
    expect(contacto?.supresion).toEqual({ solicitudes: [], enOtrasEmpresas: 0 });
    const mal = await suprimirPersona(
      base,
      socio,
      id,
      formulario({ contacto: contacto!.id, confirmacion: "Persona" }),
    );
    expect(mal).toMatchObject({ ok: false, errores: { confirmacion: [expect.any(String)] } });
    const bien = await suprimirPersona(
      base,
      socio,
      id,
      formulario({ contacto: contacto!.id, confirmacion: " Persona Inventada " }),
    );
    expect(bien).toEqual({ ok: true });
    const ficha = await fichaEmpresa(base, id);
    expect(ficha?.empresa.id).toBe(id);
    expect(ficha?.contactos).toHaveLength(0);
  });

  it("no suprime un contacto de otra empresa", async () => {
    const otra = await nuevaEmpresa(base, socio, formulario({ nombre: "Otra" }));
    await nuevoContacto(base, socio, id, formulario({ nombre: "Persona Inventada" }));
    const [contacto] = (await fichaEmpresa(base, id))?.contactos ?? [];
    const resultado = await suprimirPersona(
      base,
      socio,
      otra.ok ? otra.id! : "",
      formulario({ contacto: contacto!.id, confirmacion: "Persona Inventada" }),
    );
    expect(resultado).toMatchObject({ ok: false, errores: { contacto: [expect.any(String)] } });
  });
});
