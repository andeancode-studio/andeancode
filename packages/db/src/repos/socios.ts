import { eq } from "drizzle-orm";
import { ulid } from "ulid";
import { conAuditoria } from "../auditoria.ts";
import type { Base } from "../conexion.ts";
import { socios } from "../esquema/index.ts";

export type Socio = typeof socios.$inferSelect;

/**
 * El socio de un correo que Access ya dejó pasar. La primera vez se da de alta: así ningún correo
 * personal queda escrito en el repositorio público (D-006). Para quitarle el acceso a alguien
 * basta con Access o con `activo = false`.
 */
export async function identificarSocio(base: Base, correo: string, ahora = new Date()) {
  const limpio = correo.trim().toLowerCase();
  const existente = await base.select().from(socios).where(eq(socios.correo, limpio)).get();
  if (existente) return existente;

  const nuevo: Socio = {
    id: ulid(ahora.getTime()),
    correo: limpio,
    nombre: limpio.split("@")[0] ?? limpio,
    activo: true,
    creadoEn: ahora,
  };
  await conAuditoria(
    base,
    base.insert(socios).values(nuevo).onConflictDoNothing(),
    { socioId: null, accion: "crear", tabla: "socios", registroId: nuevo.id },
    ahora,
  );
  // Si dos peticiones llegan a la vez, gana la primera: se lee lo que quedó guardado.
  return (await base.select().from(socios).where(eq(socios.correo, limpio)).get()) ?? nuevo;
}
