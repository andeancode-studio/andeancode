import { esquemaCreada, RUTA_EVENTO, RUTA_SOLICITUD } from "@andeancode/contracts";
import { crearD1EnMemoria } from "@andeancode/db/pruebas";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import captura, { type Entorno, type Limitador } from "../../src/index.ts";

const solicitud = {
  nombre: "Ana Ríos",
  negocio: "Panadería de prueba",
  whatsapp: "300 123 4567",
  municipio: "La Ceja",
  servicio: "pagina_web",
  mensaje: "Quiero una página para mi panadería.",
  pagina_origen: "/contacto/",
  ref: "panaderia-ceja",
  autoriza_datos: true,
  turnstile: "token-de-prueba",
};

const IP = "203.0.113.7";

/** Deja pasar `cupo` llamadas por clave, como el enlace de Workers. */
function limitador(cupo: number): Limitador & { claves: string[] } {
  const claves: string[] = [];
  return {
    claves,
    async limit({ key }) {
      claves.push(key);
      return { success: claves.filter((clave) => clave === key).length <= cupo };
    },
  };
}

let base: ReturnType<typeof crearD1EnMemoria>;
let entorno: Entorno;
let turnstile: ReturnType<typeof vi.fn>;

const llamar = (ruta: string, cuerpo: unknown, cambios: Partial<Entorno> = {}) =>
  captura.fetch(
    new Request(`http://localhost${ruta}`, {
      method: "POST",
      body: JSON.stringify(cuerpo),
      headers: { "cf-connecting-ip": IP },
    }),
    { ...entorno, ...cambios },
  );

const filas = (tabla: string) => base.sqlite.prepare(`select * from ${tabla}`).all();

beforeEach(() => {
  base = crearD1EnMemoria();
  entorno = {
    MODO: "real",
    ORIGENES: "http://localhost:4321",
    BASE: base.enlace,
    TURNSTILE_SECRETO: "secreto-de-prueba",
    LIMITE_SOLICITUDES: limitador(5),
    LIMITE_EVENTOS: limitador(60),
  };
  turnstile = vi.fn(async () => Response.json({ success: true }));
  vi.stubGlobal("fetch", turnstile);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Worker de captura", () => {
  it("en modo simulado cumple el contrato sin guardar", async () => {
    const respuesta = await llamar(RUTA_SOLICITUD, solicitud, { MODO: "simulado" });
    expect(respuesta.status).toBe(201);
    expect(esquemaCreada.safeParse(await respuesta.json()).success).toBe(true);
    expect(filas("solicitudes")).toHaveLength(0);
  });

  it("guarda la solicitud limpia, con la fecha de la autorización", async () => {
    const respuesta = await llamar(RUTA_SOLICITUD, solicitud);
    expect(respuesta.status).toBe(201);
    const { id } = esquemaCreada.parse(await respuesta.json());

    const [fila] = filas("solicitudes");
    expect(fila).toMatchObject({
      id,
      whatsapp: "+573001234567",
      correo: null,
      ref: "panaderia-ceja",
      estado: "nueva",
      empresa_id: null,
    });
    expect(fila?.["autoriza_datos_en"]).toBe(fila?.["recibida_en"]);
  });

  it("envía el token y la IP a Turnstile, con el secreto", async () => {
    await llamar(RUTA_SOLICITUD, solicitud);
    const [url, opciones] = turnstile.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
    const cuerpo = opciones.body as FormData;
    expect(cuerpo.get("secret")).toBe("secreto-de-prueba");
    expect(cuerpo.get("response")).toBe("token-de-prueba");
    expect(cuerpo.get("remoteip")).toBe(IP);
  });

  it("responde 403 y no guarda si Turnstile no aprueba o no responde", async () => {
    turnstile.mockResolvedValueOnce(Response.json({ success: false }));
    expect((await llamar(RUTA_SOLICITUD, solicitud)).status).toBe(403);
    turnstile.mockRejectedValueOnce(new Error("sin red"));
    expect((await llamar(RUTA_SOLICITUD, solicitud)).status).toBe(403);
    expect(filas("solicitudes")).toHaveLength(0);
  });

  it("deja en el registro los códigos de Turnstile, sin datos de la persona", async () => {
    turnstile.mockResolvedValueOnce(
      Response.json({ success: false, "error-codes": ["invalid-input-secret"] }),
    );
    expect((await llamar(RUTA_SOLICITUD, solicitud)).status).toBe(403);
    const registro = vi.mocked(console.error).mock.calls.flat().join(" ");
    expect(registro).toContain("invalid-input-secret");
    expect(registro).not.toContain(solicitud.nombre);
    expect(registro).not.toContain(IP);
  });

  it("responde 429 al sexto envío en el mismo minuto, sin llamar a Turnstile", async () => {
    for (let envio = 0; envio < 5; envio++) {
      expect((await llamar(RUTA_SOLICITUD, solicitud)).status).toBe(201);
    }
    turnstile.mockClear();
    expect((await llamar(RUTA_SOLICITUD, solicitud)).status).toBe(429);
    expect(turnstile).not.toHaveBeenCalled();
    expect(filas("solicitudes")).toHaveLength(5);
  });

  it("los eventos tienen su propio límite y no gastan el del formulario", async () => {
    const limiteSolicitudes = limitador(5);
    const evento = { tipo: "visita_demo", demo: "nacar", ref: "panaderia-ceja", ruta: "/" };
    for (let visita = 0; visita < 10; visita++) {
      await llamar(RUTA_EVENTO, evento, { LIMITE_SOLICITUDES: limiteSolicitudes });
    }
    expect(limiteSolicitudes.claves).toHaveLength(0);
    expect(filas("eventos")).toHaveLength(10);
    expect(filas("eventos")[0]).toMatchObject({
      tipo: "visita_demo",
      demo: "nacar",
      ref: "panaderia-ceja",
    });
  });

  it("un evento inválido se descarta con 204", async () => {
    expect((await llamar(RUTA_EVENTO, { tipo: "visita_demo", ruta: "/" })).status).toBe(204);
    expect(filas("eventos")).toHaveLength(0);
  });

  it("responde 500 y no confirma nada si la base falla", async () => {
    base.sqlite.exec("drop table solicitudes");
    const respuesta = await llamar(RUTA_SOLICITUD, solicitud);
    expect(respuesta.status).toBe(500);
    expect(await respuesta.json()).toMatchObject({ error: "interno" });
  });

  it("sin configuración completa nunca confirma una solicitud (D-021)", async () => {
    for (const falta of ["BASE", "TURNSTILE_SECRETO", "LIMITE_SOLICITUDES", "LIMITE_EVENTOS"]) {
      expect((await llamar(RUTA_SOLICITUD, solicitud, { [falta]: undefined })).status).toBe(500);
    }
    expect((await llamar(RUTA_SOLICITUD, solicitud, { MODO: "pendiente" })).status).toBe(500);
    expect(filas("solicitudes")).toHaveLength(0);
  });
});
