import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { esquemaCreada, esquemaError, RUTA_EVENTO, RUTA_SOLICITUD } from "../../src/index.ts";
import { crearManejador } from "../../src/manejador.ts";
import {
  crearSimulacion,
  ORIGENES_LOCALES,
  puertosSimulados,
  SIMULAR,
} from "../../src/simulacion.ts";
import { solicitudValida } from "./datos.ts";

const simular = crearSimulacion();
const enviar = (ruta: string, cuerpo: unknown, cabeceras: Record<string, string> = {}) =>
  new Request(`http://localhost:8788${ruta}`, {
    method: "POST",
    body: typeof cuerpo === "string" ? cuerpo : JSON.stringify(cuerpo),
    headers: cabeceras,
  });

beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
});

describe("POST /v1/solicitud", () => {
  it("responde 201 con un id", async () => {
    const respuesta = await simular(enviar(RUTA_SOLICITUD, solicitudValida));
    expect(respuesta.status).toBe(201);
    expect(esquemaCreada.safeParse(await respuesta.json()).success).toBe(true);
  });

  it("responde 400 con los errores de cada campo", async () => {
    const respuesta = await simular(
      enviar(RUTA_SOLICITUD, { ...solicitudValida, nombre: "", autoriza_datos: false }),
    );
    expect(respuesta.status).toBe(400);
    const error = esquemaError.parse(await respuesta.json());
    expect(Object.keys(error.campos ?? {})).toEqual(["nombre", "autoriza_datos"]);
  });

  it.each(["{", "null", "[]", "x".repeat(20_000)])(
    "responde 400 a un cuerpo inválido",
    async (c) => {
      expect((await simular(enviar(RUTA_SOLICITUD, c))).status).toBe(400);
    },
  );

  it.each([
    [403, SIMULAR.turnstile, "turnstile"],
    [429, SIMULAR.limite, "limite"],
    [500, SIMULAR.interno, "interno"],
  ])("simula el %i", async (estado, mensaje, codigo) => {
    const respuesta = await simular(enviar(RUTA_SOLICITUD, { ...solicitudValida, mensaje }));
    expect(respuesta.status).toBe(estado);
    expect(esquemaError.parse(await respuesta.json()).error).toBe(codigo);
    // El registro nunca lleva datos de la persona (Ley 1581).
    expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(
      solicitudValida.correo,
    );
  });
});

describe("POST /v1/evento", () => {
  it.each([{ tipo: "visita_demo", demo: "musgo", ruta: "/" }, { tipo: "otro" }, "{"])(
    "siempre responde 204",
    async (cuerpo) => {
      expect((await simular(enviar(RUTA_EVENTO, cuerpo))).status).toBe(204);
    },
  );

  it("guarda solo los eventos válidos y responde 204 aunque falle el guardado", async () => {
    const guardarEvento = vi.fn().mockRejectedValue(new Error("sin base"));
    const manejar = crearManejador({ ...puertosSimulados, guardarEvento }, { origenes: [] });
    await manejar(enviar(RUTA_EVENTO, { tipo: "otro" }));
    expect(guardarEvento).not.toHaveBeenCalled();
    const respuesta = await manejar(enviar(RUTA_EVENTO, { tipo: "clic_whatsapp", ruta: "/" }));
    expect(guardarEvento).toHaveBeenCalledOnce();
    expect(respuesta.status).toBe(204);
  });
});

describe("HTTP", () => {
  it("solo permite CORS a los orígenes configurados", async () => {
    const origen = ORIGENES_LOCALES[0];
    const propia = await simular(enviar(RUTA_SOLICITUD, solicitudValida, { origin: origen }));
    expect(propia.headers.get("access-control-allow-origin")).toBe(origen);
    const ajena = await simular(
      enviar(RUTA_SOLICITUD, solicitudValida, { origin: "https://otro.com" }),
    );
    expect(ajena.headers.get("access-control-allow-origin")).toBeNull();
  });

  it("no ofrece lectura: GET responde 405 y otra ruta 404", async () => {
    expect((await simular(new Request(`http://localhost${RUTA_SOLICITUD}`))).status).toBe(405);
    expect((await simular(new Request("http://localhost/v1/solicitudes"))).status).toBe(404);
  });
});
