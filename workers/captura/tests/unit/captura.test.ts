import { esquemaCreada, RUTA_EVENTO, RUTA_SOLICITUD } from "@andeancode/contracts";
import { afterEach, describe, expect, it, vi } from "vitest";
import captura from "../../src/index.ts";

const solicitud = {
  nombre: "Ana Ríos",
  negocio: "Panadería de prueba",
  whatsapp: "300 123 4567",
  municipio: "La Ceja",
  servicio: "pagina_web",
  mensaje: "Quiero una página para mi panadería.",
  pagina_origen: "/contacto/",
  autoriza_datos: true,
  turnstile: "token-de-prueba",
};

const llamar = (modo: string, ruta: string, cuerpo: unknown) =>
  captura.fetch(
    new Request(`http://localhost${ruta}`, { method: "POST", body: JSON.stringify(cuerpo) }),
    { MODO: modo, ORIGENES: "http://localhost:4321" },
  );

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Worker de captura", () => {
  it("en modo simulado cumple el contrato", async () => {
    const respuesta = await llamar("simulado", RUTA_SOLICITUD, solicitud);
    expect(respuesta.status).toBe(201);
    expect(esquemaCreada.safeParse(await respuesta.json()).success).toBe(true);
    expect((await llamar("simulado", RUTA_SOLICITUD, {})).status).toBe(400);
    expect((await llamar("simulado", RUTA_EVENTO, {})).status).toBe(204);
  });

  it("sin base de datos nunca confirma una solicitud", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await llamar("pendiente", RUTA_SOLICITUD, solicitud)).status).toBe(500);
    const evento = { tipo: "clic_whatsapp", ruta: "/" };
    expect((await llamar("pendiente", RUTA_EVENTO, evento)).status).toBe(204);
  });
});
