import type { BatchItem } from "drizzle-orm/batch";
import type { Base } from "./conexion.ts";
import { auditoria, type ACCIONES_AUDITORIA } from "./esquema/index.ts";

export interface EntradaAuditoria {
  /** null cuando el cambio lo hace el sistema. */
  socioId: string | null;
  accion: (typeof ACCIONES_AUDITORIA)[number];
  tabla: string;
  registroId: string;
  antes?: Record<string, unknown> | null;
  despues?: Record<string, unknown> | null;
}

const registro = (base: Base, entrada: EntradaAuditoria, ahora: Date) =>
  base.insert(auditoria).values({
    socioId: entrada.socioId,
    accion: entrada.accion,
    tabla: entrada.tabla,
    registroId: entrada.registroId,
    antes: entrada.antes ?? null,
    despues: entrada.despues ?? null,
    ocurridaEn: ahora,
  });

/**
 * Aplica cambios y sus registros de auditoría en el mismo `batch` de D1 (D-003): si uno falla,
 * no queda ninguno. Todo cambio desde el panel pasa por aquí.
 */
export async function loteConAuditoria(
  base: Base,
  cambios: BatchItem<"sqlite">[],
  entradas: EntradaAuditoria[],
  ahora = new Date(),
) {
  const [primero, ...resto] = cambios;
  if (!primero) throw new Error("Un lote necesita al menos un cambio.");
  await base.batch([
    primero,
    ...resto,
    ...entradas.map((entrada) => registro(base, entrada, ahora)),
  ]);
}

/** Un cambio con su registro, en el mismo `batch`. */
export const conAuditoria = (
  base: Base,
  cambio: BatchItem<"sqlite">,
  entrada: EntradaAuditoria,
  ahora = new Date(),
) => loteConAuditoria(base, [cambio], [entrada], ahora);

/** Solo los campos que cambiaron, para no copiar a la auditoría datos que no se tocaron. */
export function diferencias<T extends Record<string, unknown>>(antes: T, despues: Partial<T>) {
  const previos: Record<string, unknown> = {};
  const nuevos: Record<string, unknown> = {};
  for (const [campo, valor] of Object.entries(despues)) {
    const anterior = antes[campo];
    const igual =
      anterior instanceof Date && valor instanceof Date
        ? anterior.getTime() === valor.getTime()
        : anterior === valor;
    if (!igual) {
      previos[campo] = anterior;
      nuevos[campo] = valor;
    }
  }
  return { antes: previos, despues: nuevos };
}
