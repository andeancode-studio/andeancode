import { describe, expect, it } from "vitest";
import { esquemaEvento, esquemaSolicitud } from "../../src/index.ts";
import { solicitudValida } from "./datos.ts";

const errores = (datos: unknown) =>
  esquemaSolicitud.safeParse(datos).error?.issues.map((error) => error.path.join(".")) ?? [];

describe("esquemaSolicitud", () => {
  it("acepta una solicitud completa y limpia los datos", () => {
    const datos = esquemaSolicitud.parse({
      ...solicitudValida,
      nombre: "  Ana Ríos ",
      correo: "ANA@Ejemplo.com",
      ref: "PANADERIA-01",
    });
    expect(datos).toMatchObject({
      nombre: "Ana Ríos",
      correo: "ana@ejemplo.com",
      ref: "panaderia-01",
    });
  });

  it.each([
    ["300 123 4567", "+573001234567"],
    ["57 300 123 4567", "+573001234567"],
    ["+57 (300) 123-4567", "+573001234567"],
    ["+34 612 345 678", "+34612345678"],
    ["+1 415 555 0100", "+14155550100"],
  ])("normaliza el WhatsApp %s", (entrada, salida) => {
    expect(esquemaSolicitud.parse({ ...solicitudValida, whatsapp: entrada }).whatsapp).toBe(salida);
  });

  it("ignora un código ?r= dañado en vez de rechazar la solicitud", () => {
    for (const ref of ["panaderia-01.", "a b", "x", ""]) {
      const resultado = esquemaSolicitud.safeParse({ ...solicitudValida, ref });
      expect(resultado.success).toBe(true);
      expect(resultado.data?.ref).toBeUndefined();
    }
  });

  it("explica en español un correo demasiado largo", () => {
    const resultado = esquemaSolicitud.safeParse({
      ...solicitudValida,
      correo: `${"a".repeat(250)}@ejemplo.com`,
    });
    expect(resultado.error?.issues[0]?.message).toBe("Use máximo 254 caracteres.");
  });

  it("acepta solo correo o solo WhatsApp, con el otro vacío", () => {
    expect(errores({ ...solicitudValida, whatsapp: "" })).toEqual([]);
    expect(errores({ ...solicitudValida, correo: "", whatsapp: "3001234567" })).toEqual([]);
  });

  it("exige al menos un medio de contacto, aunque fallen otros campos", () => {
    expect(errores({ ...solicitudValida, correo: "", whatsapp: " " })).toEqual(["correo"]);
    expect(errores({ ...solicitudValida, correo: "", nombre: "" })).toEqual(["nombre", "correo"]);
  });

  it.each([
    ["correo", "no-es-correo"],
    ["whatsapp", "12345"],
    ["whatsapp", "+57 300 123 456"],
    ["whatsapp", "+57 604 123 4567"],
    ["whatsapp", "3001234567 8"],
    ["servicio", "marketing"],
    ["mensaje", "corto"],
    ["pagina_origen", "https://otro.com/"],
    ["pagina_origen", "/contacto?correo=ana@ejemplo.com"],
    ["autoriza_datos", false],
    ["turnstile", ""],
  ])("rechaza %s = %s", (campo, valor) => {
    expect(errores({ ...solicitudValida, [campo]: valor })).toEqual([campo]);
  });
});

describe("esquemaEvento", () => {
  it("acepta una visita con y sin código", () => {
    const visita = { tipo: "visita_demo", demo: "nacar", ruta: "/" };
    expect(esquemaEvento.safeParse(visita).success).toBe(true);
    expect(esquemaEvento.safeParse({ ...visita, ref: "panaderia-01" }).success).toBe(true);
  });

  it("guarda la visita aunque el código venga dañado", () => {
    const resultado = esquemaEvento.safeParse({
      tipo: "visita_demo",
      demo: "nacar",
      ref: "panaderia-01.",
      ruta: "/",
    });
    expect(resultado.success).toBe(true);
    expect(resultado.data?.ref).toBeUndefined();
  });

  it("exige la demo en las visitas, pero no en los clics de WhatsApp", () => {
    expect(esquemaEvento.safeParse({ tipo: "visita_demo", ruta: "/" }).success).toBe(false);
    expect(esquemaEvento.safeParse({ tipo: "clic_whatsapp", ruta: "/" }).success).toBe(true);
  });
});
