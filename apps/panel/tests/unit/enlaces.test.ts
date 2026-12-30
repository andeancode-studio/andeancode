import { DEMOS } from "@andeancode/contracts";
import { conectar, identificarSocio, type Base, type Socio } from "@andeancode/db";
import { crearD1EnMemoria } from "@andeancode/db/pruebas";
import { PATRON_CODIGO, URL_DEMOS } from "@andeancode/dominio";
import { beforeEach, describe, expect, it } from "vitest";
import {
  apagarEnlace,
  fichaEmpresa,
  nuevaEmpresa,
  nuevoEnlace,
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
  const creada = await nuevaEmpresa(base, socio, formulario({ nombre: "Café de prueba" }));
  if (!creada.ok || !creada.id) throw new Error("no se creó la empresa");
  id = creada.id;
});

describe("enlaces ?r= en la ficha", () => {
  it("tiene la dirección de cada demo del contrato", () => {
    expect(Object.keys(URL_DEMOS).sort()).toEqual([...DEMOS].sort());
  });

  it("crea un enlace con el nombre del negocio y la dirección de la demo", async () => {
    expect(await nuevoEnlace(base, socio, id, formulario({ demo: "nacar" }))).toEqual({ ok: true });
    const [enlace] = (await fichaEmpresa(base, id))?.enlaces ?? [];
    expect(enlace?.codigo).toMatch(/^cafe-de-prueba-[a-z2-9]{4}$/);
    expect(enlace?.codigo).toMatch(PATRON_CODIGO);
    expect(enlace?.url).toBe(`https://demo-nacar.andeancode.workers.dev/?r=${enlace?.codigo}`);
    expect(enlace).toMatchObject({ visitas: 0, ultimaVisitaTexto: null });
  });

  it("rechaza una demo que no existe", async () => {
    const mal = await nuevoEnlace(base, socio, id, formulario({ demo: "otra" }));
    expect(mal).toMatchObject({ ok: false, errores: { demo: [expect.any(String)] } });
  });

  it("desactiva un enlace una sola vez", async () => {
    await nuevoEnlace(base, socio, id, formulario({ demo: "musgo" }));
    const [enlace] = (await fichaEmpresa(base, id))?.enlaces ?? [];
    const datos = formulario({ enlace: enlace!.id });
    expect(await apagarEnlace(base, socio, id, datos)).toEqual({ ok: true });
    expect(await apagarEnlace(base, socio, id, datos)).toMatchObject({ ok: false });
    expect((await fichaEmpresa(base, id))?.enlaces[0]?.desactivadoEn).toBeInstanceOf(Date);
  });
});
