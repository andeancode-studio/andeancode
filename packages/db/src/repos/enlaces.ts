import { and, eq, isNull, lt, or, sql } from "drizzle-orm";
import { ulid } from "ulid";
import { conAuditoria } from "../auditoria.ts";
import type { Base } from "../conexion.ts";
import type { DEMOS } from "@andeancode/contracts";
import { enlacesDemo, eventos } from "../esquema/index.ts";

export type EnlaceDemo = typeof enlacesDemo.$inferSelect;

/**
 * Una visita a una demo cuenta para un enlace si llegó antes de desactivarlo. Si el enlace se
 * reenvió a otra persona y se desactivó, lo que llegue después ya no se atribuye a la empresa.
 */
export const visitaQueCuenta = and(
  eq(eventos.tipo, "visita_demo"),
  or(isNull(enlacesDemo.desactivadoEn), lt(eventos.ocurridoEn, enlacesDemo.desactivadoEn)),
);

const UNICO = /unique constraint failed: enlaces_demo\.codigo/i;

/**
 * Crea un enlace `?r=` para la empresa. `codigo` arma un código nuevo en cada intento: si ya
 * existe, se vuelve a probar, hasta 3 veces.
 */
export async function crearEnlace(
  base: Base,
  socioId: string,
  datos: { empresaId: string; demo: (typeof DEMOS)[number] | null; codigo: () => string },
  ahora = new Date(),
): Promise<EnlaceDemo> {
  for (let intento = 1; ; intento++) {
    const fila = {
      id: ulid(ahora.getTime()),
      codigo: datos.codigo(),
      empresaId: datos.empresaId,
      demo: datos.demo,
      creadoPor: socioId,
    };
    try {
      await conAuditoria(
        base,
        base.insert(enlacesDemo).values({ ...fila, creadoEn: ahora }),
        { socioId, accion: "crear", tabla: "enlaces_demo", registroId: fila.id, despues: fila },
        ahora,
      );
      return { ...fila, creadoEn: ahora, desactivadoEn: null };
    } catch (error) {
      if (intento >= 3 || !UNICO.test(String((error as Error)?.cause ?? error))) throw error;
    }
  }
}

/** Desactiva un enlace de la empresa. Devuelve false si no existe o ya estaba desactivado. */
export async function desactivarEnlace(
  base: Base,
  socioId: string,
  empresaId: string,
  enlaceId: string,
  ahora = new Date(),
) {
  const enlace = await base
    .select()
    .from(enlacesDemo)
    .where(and(eq(enlacesDemo.id, enlaceId), eq(enlacesDemo.empresaId, empresaId)))
    .get();
  if (!enlace || enlace.desactivadoEn) return false;
  await conAuditoria(
    base,
    base
      .update(enlacesDemo)
      .set({ desactivadoEn: ahora })
      .where(and(eq(enlacesDemo.id, enlaceId), sql`${enlacesDemo.desactivadoEn} is null`)),
    {
      socioId,
      accion: "actualizar",
      tabla: "enlaces_demo",
      registroId: enlaceId,
      antes: { desactivadoEn: null },
      despues: { desactivadoEn: ahora },
    },
    ahora,
  );
  return true;
}
