import { crearManejador, type Opciones, type Puertos } from "./manejador.ts";

/** Valores del campo `mensaje` que fuerzan cada error, para probar todos los estados. */
export const SIMULAR = {
  turnstile: "simular error 403",
  limite: "simular error 429",
  interno: "simular error 500",
} as const;

export const ID_SIMULADO = "01K00000000000000000000000";

/** Orígenes locales de apps/web: `astro dev` y `astro preview` (pruebas). */
export const ORIGENES_LOCALES = ["http://localhost:4321", "http://127.0.0.1:4321"] as const;

/** No guarda nada y acepta cualquier verificación. */
export const puertosSimulados: Puertos = {
  permitir: async () => true,
  verificarTurnstile: async () => true,
  guardarSolicitud: async () => ID_SIMULADO,
  guardarEvento: async () => {},
};

/** Responde como la API real, sin red ni base de datos. */
export function crearSimulacion(opciones: Opciones = { origenes: ORIGENES_LOCALES }) {
  return async (peticion: Request): Promise<Response> => {
    const cuerpo = await peticion.clone().text();
    const manejar = crearManejador(
      {
        ...puertosSimulados,
        permitir: async () => !cuerpo.includes(SIMULAR.limite),
        verificarTurnstile: async () => !cuerpo.includes(SIMULAR.turnstile),
        guardarSolicitud: async () => {
          if (cuerpo.includes(SIMULAR.interno)) throw new Error("error simulado");
          return ID_SIMULADO;
        },
      },
      opciones,
    );
    return manejar(peticion);
  };
}
