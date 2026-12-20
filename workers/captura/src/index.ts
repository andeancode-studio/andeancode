import { RUTA_EVENTO } from "@andeancode/contracts";
import { crearManejador, type Puertos } from "@andeancode/contracts/manejador";
import { puertosSimulados } from "@andeancode/contracts/simulacion";
import { conectar, guardarEvento, guardarSolicitud, type EnlaceD1 } from "@andeancode/db";
import { verificarTurnstile } from "./turnstile.ts";

/** Enlace de límite de envíos de Workers: cuenta por clave en cada ubicación de Cloudflare. */
export interface Limitador {
  limit(opciones: { key: string }): Promise<{ success: boolean }>;
}

export interface Entorno {
  /** "simulado" no guarda nada; "real" guarda en D1. Cualquier otro valor responde 500. */
  MODO: string;
  ORIGENES: string;
  BASE?: EnlaceD1;
  TURNSTILE_SECRETO?: string;
  LIMITE_SOLICITUDES?: Limitador;
  LIMITE_EVENTOS?: Limitador;
}

const sinConfigurar = async (): Promise<never> => {
  throw new Error("La captura no tiene D1, Turnstile o límite configurados.");
};

/** Sin configuración completa, mejor un error visible que perder el mensaje de un prospecto (D-021). */
const puertosPendientes: Puertos = {
  permitir: async () => true,
  verificarTurnstile: sinConfigurar,
  guardarSolicitud: sinConfigurar,
  guardarEvento: sinConfigurar,
};

function puertosReales(entorno: Entorno, ruta: string): Puertos {
  const { BASE, TURNSTILE_SECRETO, LIMITE_SOLICITUDES, LIMITE_EVENTOS } = entorno;
  if (!BASE || !TURNSTILE_SECRETO || !LIMITE_SOLICITUDES || !LIMITE_EVENTOS) {
    return puertosPendientes;
  }
  const base = conectar(BASE);
  // Cada ruta tiene su propio límite, para que las visitas a las demos no gasten los envíos.
  const limitador = ruta === RUTA_EVENTO ? LIMITE_EVENTOS : LIMITE_SOLICITUDES;
  return {
    permitir: async (ip) => (await limitador.limit({ key: ip })).success,
    verificarTurnstile: (token, ip) => verificarTurnstile(TURNSTILE_SECRETO, token, ip),
    guardarSolicitud: (solicitud) => guardarSolicitud(base, solicitud),
    guardarEvento: (evento) => guardarEvento(base, evento),
  };
}

function elegirPuertos(entorno: Entorno, ruta: string): Puertos {
  if (entorno.MODO === "simulado") return puertosSimulados;
  if (entorno.MODO === "real") return puertosReales(entorno, ruta);
  return puertosPendientes;
}

export default {
  fetch(peticion: Request, entorno: Entorno): Promise<Response> {
    const puertos = elegirPuertos(entorno, new URL(peticion.url).pathname);
    const origenes = entorno.ORIGENES.split(",").map((origen) => origen.trim());
    return crearManejador(puertos, { origenes })(peticion);
  },
};
