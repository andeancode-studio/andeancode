/** Bogotá no cambia de hora: siempre UTC-5 (D-004). */
const DESFASE_BOGOTA_MS = 5 * 60 * 60 * 1000;
const DIA_MS = 24 * 60 * 60 * 1000;

/** Primer instante del día siguiente en Bogotá: lo que vence «hoy» es todo lo anterior. */
export function finDelDiaBogota(ahora: Date): Date {
  const local = ahora.getTime() - DESFASE_BOGOTA_MS;
  const inicioDelDia = Math.floor(local / DIA_MS) * DIA_MS;
  return new Date(inicioDelDia + DIA_MS + DESFASE_BOGOTA_MS);
}

/** Primer instante del día de hoy en Bogotá. */
export const inicioDelDiaBogota = (ahora: Date) =>
  new Date(finDelDiaBogota(ahora).getTime() - DIA_MS);

export const haceDias = (ahora: Date, dias: number) => new Date(ahora.getTime() - dias * DIA_MS);
