import { ETAPAS_ACTIVAS } from "@andeancode/dominio";
import type { Socio } from "../acceso.ts";

/**
 * Los servicios reúnen reglas (packages/dominio) y datos (repos de packages/db). Las rutas solo
 * los llaman. La pantalla Hoy, con datos reales, es el bloque P3.
 */
export function prepararInicio(socio: Socio) {
  return { correo: socio.correo, etapas: ETAPAS_ACTIVAS };
}
