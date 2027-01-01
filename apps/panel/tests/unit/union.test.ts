// Prueba de la unión (docs/PLAN.md): lo que entra por el Worker de captura real llega al panel.
// Cubre dos puntos de la lista: la solicitud aparece en la bandeja, y una visita con ?r= queda en la
// empresa correcta. Turnstile y el límite de envíos se imitan; la base es la misma D1 en memoria.
import { RUTA_EVENTO, RUTA_SOLICITUD } from "@andeancode/contracts";
import { conectar, identificarSocio, type Base, type Socio } from "@andeancode/db";
import { crearD1EnMemoria } from "@andeancode/db/pruebas";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import captura, { type Entorno } from "@andeancode/captura";
import {
  bandeja,
  convertir,
  fichaEmpresa,
  nuevoEnlace,
} from "../../src/lib/server/servicios/crm.ts";
import { prepararHoy } from "../../src/lib/server/servicios/hoy.ts";

const sinLimite = { limit: async () => ({ success: true }) };

let base: Base;
let socio: Socio;
let entorno: Entorno;

const enviar = (ruta: string, cuerpo: unknown) =>
  captura.fetch(
    new Request(`http://localhost${ruta}`, {
      method: "POST",
      body: JSON.stringify(cuerpo),
      headers: { origin: "http://localhost:4321", "cf-connecting-ip": "203.0.113.7" },
    }),
    entorno,
  );

const formulario = (datos: Record<string, string>) => {
  const form = new FormData();
  for (const [campo, valor] of Object.entries(datos)) form.append(campo, valor);
  return form;
};

beforeEach(async () => {
  const d1 = crearD1EnMemoria();
  base = conectar(d1.enlace);
  socio = await identificarSocio(base, "socio@ejemplo.com");
  entorno = {
    MODO: "real",
    ORIGENES: "http://localhost:4321",
    BASE: d1.enlace,
    TURNSTILE_SECRETO: "secreto-de-prueba",
    LIMITE_SOLICITUDES: sinLimite,
    LIMITE_EVENTOS: sinLimite,
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => Response.json({ success: true })),
  );
});

afterEach(() => vi.unstubAllGlobals());

describe("unión de la página y el panel", () => {
  it("una solicitud enviada por la captura aparece en la bandeja y en Hoy", async () => {
    const respuesta = await enviar(RUTA_SOLICITUD, {
      nombre: "Persona Inventada",
      negocio: "Panadería Inventada",
      whatsapp: "300 123 4567",
      municipio: "Rionegro",
      servicio: "pagina_web",
      mensaje: "Quiero una página para mi panadería.",
      pagina_origen: "/",
      autoriza_datos: true,
      turnstile: "token-de-prueba",
    });
    expect(respuesta.status).toBe(201);

    const { solicitudes } = await bandeja(base, "nueva");
    expect(solicitudes).toEqual([
      expect.objectContaining({ negocio: "Panadería Inventada", whatsapp: "+573001234567" }),
    ]);
    const hoy = await prepararHoy(base, socio);
    expect(hoy.solicitudes.map((s) => s.negocio)).toEqual(["Panadería Inventada"]);
  });

  it("una visita a una demo con ?r= queda en la empresa correcta", async () => {
    await enviar(RUTA_SOLICITUD, {
      nombre: "Persona Inventada",
      negocio: "Panadería Inventada",
      correo: "persona@ejemplo.com",
      municipio: "Rionegro",
      servicio: "pagina_web",
      mensaje: "Quiero una página para mi panadería.",
      pagina_origen: "/",
      autoriza_datos: true,
      turnstile: "token-de-prueba",
    });
    const [recibida] = (await bandeja(base, null)).solicitudes;
    const convertida = await convertir(base, socio, recibida!.id);
    const empresaId = convertida.ok ? convertida.id! : "";
    const otra = await convertir(base, socio, recibida!.id);
    expect(otra).toEqual({ ok: true, id: empresaId });

    await nuevoEnlace(base, socio, empresaId, formulario({ demo: "nacar" }));
    const [enlace] = (await fichaEmpresa(base, empresaId))!.enlaces;
    expect(enlace?.url).toContain(`?r=${enlace?.codigo}`);

    // La demo envía el código tal como llega en la dirección, aunque venga en mayúsculas.
    const visita = (ref: string) =>
      enviar(RUTA_EVENTO, { tipo: "visita_demo", demo: "nacar", ref, ruta: "/" });
    expect((await visita(enlace!.codigo.toUpperCase())).status).toBe(204);
    expect((await visita("otro-codigo")).status).toBe(204);
    expect((await visita(`${enlace!.codigo}.`)).status).toBe(204);

    const ficha = await fichaEmpresa(base, empresaId);
    expect(ficha?.enlaces[0]).toMatchObject({ visitas: 1 });
    const hoy = await prepararHoy(base, socio);
    expect(hoy.visitas).toEqual([expect.objectContaining({ empresaId, visitas: 1 })]);
  });
});
