/** Recorrido de una empresa, de prospecto a cliente, en orden. */
export const ETAPAS_ACTIVAS = [
  "nuevo",
  "contactado",
  "demo_vista",
  "reunion",
  "propuesta",
  "cliente",
] as const;

/** Salidas del recorrido, posibles desde cualquier etapa. */
export const ETAPAS_LATERALES = ["en_pausa", "descartada"] as const;

export const ETAPAS = [...ETAPAS_ACTIVAS, ...ETAPAS_LATERALES] as const;

export type EtapaActiva = (typeof ETAPAS_ACTIVAS)[number];
export type Etapa = (typeof ETAPAS)[number];

export function esActiva(etapa: Etapa): etapa is EtapaActiva {
  return (ETAPAS_ACTIVAS as readonly Etapa[]).includes(etapa);
}

/**
 * Reglas de cambio de etapa (D-016):
 * - en el recorrido solo se avanza, y se pueden saltar etapas;
 * - a "en_pausa" y "descartada" se llega desde cualquiera;
 * - desde ellas se vuelve a cualquier etapa activa.
 */
export function puedePasar(desde: Etapa, hasta: Etapa): boolean {
  if (desde === hasta) return false;
  if (!esActiva(hasta) || !esActiva(desde)) return true;
  return ETAPAS_ACTIVAS.indexOf(hasta) > ETAPAS_ACTIVAS.indexOf(desde);
}
