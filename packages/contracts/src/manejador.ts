import { z } from "zod";
import { esquemaEvento, esquemaSolicitud, type Evento, type Solicitud } from "./esquemas.ts";
import {
  RUTA_EVENTO,
  RUTA_SOLICITUD,
  type RespuestaCreada,
  type RespuestaError,
} from "./respuestas.ts";

/**
 * Comportamiento HTTP del contrato (docs/CONTRATO.md). La simulación y el Worker usan este mismo
 * manejador y solo cambian los puertos, así que no pueden responder distinto.
 */
export interface Puertos {
  /** false cuando la dirección ya envió demasiado. */
  permitir(ip: string): Promise<boolean>;
  verificarTurnstile(token: string, ip: string): Promise<boolean>;
  /** Devuelve el id (ULID) de la solicitud guardada. */
  guardarSolicitud(solicitud: Solicitud): Promise<string>;
  guardarEvento(evento: Evento): Promise<void>;
}

export interface Opciones {
  /** Orígenes que pueden leer la respuesta desde el navegador. */
  origenes: readonly string[];
}

type Responder = (
  status: number,
  cuerpo: RespuestaCreada | RespuestaError,
  extra?: Record<string, string>,
) => Response;

const TAMANO_MAXIMO = 16_384;

const MENSAJES = {
  turnstile: "No pudimos verificar que sea una persona. Intente de nuevo.",
  limite: "Recibimos varios envíos seguidos. Espere un momento e intente de nuevo.",
  interno: "No pudimos guardar su mensaje. Intente de nuevo o escríbanos por WhatsApp.",
};

async function leerJson(peticion: Request): Promise<unknown> {
  if (Number(peticion.headers.get("content-length") ?? 0) > TAMANO_MAXIMO) return undefined;
  const cuerpo = await peticion.text();
  if (cuerpo.length > TAMANO_MAXIMO) return undefined;
  try {
    return JSON.parse(cuerpo);
  } catch {
    return undefined;
  }
}

function cabecerasCors(peticion: Request, origenes: readonly string[]): Record<string, string> {
  const origen = peticion.headers.get("origin");
  if (!origen || !origenes.includes(origen)) return { Vary: "Origin" };
  return {
    Vary: "Origin",
    "Access-Control-Allow-Origin": origen,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    // sendBeacon siempre envía credenciales, y el navegador lo exige en la respuesta.
    "Access-Control-Allow-Credentials": "true",
  };
}

export function crearManejador(puertos: Puertos, { origenes }: Opciones) {
  async function recibirSolicitud(peticion: Request, ip: string, responder: Responder) {
    if (!(await puertos.permitir(ip))) {
      return responder(429, { error: "limite", mensaje: MENSAJES.limite });
    }
    const datos = esquemaSolicitud.safeParse(await leerJson(peticion));
    if (!datos.success) {
      return responder(400, {
        error: "validacion",
        mensaje: "Revise los campos marcados.",
        campos: z.flattenError(datos.error).fieldErrors,
      });
    }
    if (!(await puertos.verificarTurnstile(datos.data.turnstile, ip))) {
      return responder(403, { error: "turnstile", mensaje: MENSAJES.turnstile });
    }
    return responder(201, { id: await puertos.guardarSolicitud(datos.data) });
  }

  async function recibirEvento(peticion: Request, ip: string) {
    const evento = esquemaEvento.safeParse(await leerJson(peticion));
    if (evento.success && (await puertos.permitir(ip))) await puertos.guardarEvento(evento.data);
  }

  return async function manejar(peticion: Request): Promise<Response> {
    const { pathname } = new URL(peticion.url);
    const cors = cabecerasCors(peticion, origenes);
    const responder: Responder = (status, cuerpo, extra) =>
      Response.json(cuerpo, {
        status,
        headers: { ...cors, "Cache-Control": "no-store", ...extra },
      });

    if (pathname !== RUTA_SOLICITUD && pathname !== RUTA_EVENTO) {
      return responder(404, { error: "no_encontrada", mensaje: "No existe." });
    }
    if (peticion.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (peticion.method !== "POST") {
      return responder(405, { error: "metodo", mensaje: "Use POST." }, { Allow: "POST, OPTIONS" });
    }

    const ip = peticion.headers.get("cf-connecting-ip") ?? "local";

    if (pathname === RUTA_EVENTO) {
      // sendBeacon no lee la respuesta: un evento inválido o fallido se descarta, siempre con 204.
      try {
        await recibirEvento(peticion, ip);
      } catch {
        console.error("captura: no se pudo guardar el evento");
      }
      return new Response(null, { status: 204, headers: cors });
    }

    try {
      return await recibirSolicitud(peticion, ip, responder);
    } catch {
      // Sin datos de la solicitud en el registro (Ley 1581).
      console.error("captura: no se pudo guardar la solicitud");
      return responder(500, { error: "interno", mensaje: MENSAJES.interno });
    }
  };
}
