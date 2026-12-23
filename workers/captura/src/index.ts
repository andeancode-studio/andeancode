import { crearManejador, type Puertos } from "@andeancode/contracts/manejador";
import { puertosSimulados } from "@andeancode/contracts/simulacion";

export interface Entorno {
  MODO: string;
  ORIGENES: string;
}

const sinBase = async (): Promise<never> => {
  throw new Error("La captura se conecta a D1 en el bloque P2.");
};

/** Hasta P2 no hay dónde guardar: mejor un error visible que perder el mensaje de un prospecto. */
const puertosPendientes: Puertos = {
  permitir: async () => true,
  verificarTurnstile: sinBase,
  guardarSolicitud: sinBase,
  guardarEvento: sinBase,
};

export default {
  fetch(peticion: Request, entorno: Entorno): Promise<Response> {
    const puertos = entorno.MODO === "simulado" ? puertosSimulados : puertosPendientes;
    const origenes = entorno.ORIGENES.split(",").map((origen) => origen.trim());
    return crearManejador(puertos, { origenes })(peticion);
  },
};
