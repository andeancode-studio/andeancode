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

/**
 * Aplica un cambio y su registro de auditoría en el mismo `batch` de D1 (D-003): si uno falla,
 * no queda ninguno. Todo cambio desde el panel pasa por aquí.
 */
export async function conAuditoria(
  base: Base,
  cambio: BatchItem<"sqlite">,
  entrada: EntradaAuditoria,
  ahora = new Date(),
) {
  await base.batch([
    cambio,
    base.insert(auditoria).values({
      socioId: entrada.socioId,
      accion: entrada.accion,
      tabla: entrada.tabla,
      registroId: entrada.registroId,
      antes: entrada.antes ?? null,
      despues: entrada.despues ?? null,
      ocurridaEn: ahora,
    }),
  ]);
}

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
