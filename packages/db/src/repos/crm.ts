import {
  and,
  asc,
  count,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNotNull,
  isNull,
  max,
  ne,
  or,
} from "drizzle-orm";
import { ulid } from "ulid";
import { diferencias, loteConAuditoria, type EntradaAuditoria } from "../auditoria.ts";
import type { Base } from "../conexion.ts";
import { visitaQueCuenta } from "./enlaces.ts";
import {
  actividades,
  auditoria,
  contactos,
  empresas,
  enlacesDemo,
  ESTADOS_SOLICITUD,
  eventos,
  solicitudes,
  type TIPOS_ACTIVIDAD,
} from "../esquema/index.ts";

export type Solicitud = typeof solicitudes.$inferSelect;
export type Empresa = typeof empresas.$inferSelect;
export type Contacto = typeof contactos.$inferSelect;
export type EstadoSolicitud = (typeof ESTADOS_SOLICITUD)[number];
export type TipoActividad = (typeof TIPOS_ACTIVIDAD)[number];

const LIMITE = 100;

const nuevoId = (ahora: Date) => ulid(ahora.getTime());

// --- Solicitudes ---------------------------------------------------------------------------

export function listarSolicitudes(base: Base, estado?: EstadoSolicitud) {
  return base
    .select()
    .from(solicitudes)
    .where(estado ? eq(solicitudes.estado, estado) : undefined)
    .orderBy(desc(solicitudes.recibidaEn))
    .limit(LIMITE);
}

export const obtenerSolicitud = (base: Base, id: string) =>
  base.select().from(solicitudes).where(eq(solicitudes.id, id)).get();

export async function cambiarEstadoSolicitud(
  base: Base,
  socioId: string,
  solicitud: Solicitud,
  estado: EstadoSolicitud,
  ahora = new Date(),
) {
  await loteConAuditoria(
    base,
    [base.update(solicitudes).set({ estado }).where(eq(solicitudes.id, solicitud.id))],
    [
      {
        socioId,
        accion: "actualizar",
        tabla: "solicitudes",
        registroId: solicitud.id,
        ...diferencias(solicitud, { estado }),
      },
    ],
    ahora,
  );
}

/**
 * Crea la empresa y su contacto desde una solicitud, y la marca convertida, en un solo `batch`.
 * El contacto conserva la fecha en que autorizó sus datos (Ley 1581).
 */
export async function convertirSolicitud(
  base: Base,
  socioId: string,
  solicitud: Solicitud,
  ahora = new Date(),
) {
  const empresaId = nuevoId(ahora);
  const contactoId = nuevoId(new Date(ahora.getTime() + 1));
  const empresa = {
    id: empresaId,
    nombre: solicitud.negocio,
    municipio: solicitud.municipio,
    solicitudOrigenId: solicitud.id,
  };
  const contacto = {
    id: contactoId,
    empresaId,
    nombre: solicitud.nombre,
    correo: solicitud.correo,
    whatsapp: solicitud.whatsapp,
    autorizaDatosEn: solicitud.autorizaDatosEn,
  };
  const lote = loteConAuditoria(
    base,
    [
      base.insert(empresas).values({ ...empresa, creadaEn: ahora, actualizadaEn: ahora }),
      base.insert(contactos).values({ ...contacto, creadoEn: ahora }),
      base
        .update(solicitudes)
        .set({ estado: "convertida", empresaId })
        .where(eq(solicitudes.id, solicitud.id)),
    ],
    [
      { socioId, accion: "crear", tabla: "empresas", registroId: empresaId, despues: empresa },
      { socioId, accion: "crear", tabla: "contactos", registroId: contactoId, despues: contacto },
      {
        socioId,
        accion: "actualizar",
        tabla: "solicitudes",
        registroId: solicitud.id,
        ...diferencias(solicitud, { estado: "convertida", empresaId }),
      },
    ],
    ahora,
  );
  try {
    await lote;
    return empresaId;
  } catch (error) {
    // Otra conversión de la misma solicitud ganó: el batch entero se deshizo y se usa la suya.
    const ganadora = await base
      .select({ id: empresas.id })
      .from(empresas)
      .where(eq(empresas.solicitudOrigenId, solicitud.id))
      .get();
    if (ganadora) return ganadora.id;
    throw error;
  }
}

// --- Empresas ------------------------------------------------------------------------------

export function listarEmpresas(base: Base, etapa?: Empresa["etapa"]) {
  return base
    .select()
    .from(empresas)
    .where(etapa ? eq(empresas.etapa, etapa) : undefined)
    .orderBy(desc(empresas.actualizadaEn))
    .limit(LIMITE);
}

/** La empresa con sus contactos, actividades y enlaces `?r=`, en un solo viaje a D1. */
export async function obtenerEmpresa(base: Base, id: string) {
  const [empresa, suyos, bitacora, enlaces] = await base.batch([
    base.select().from(empresas).where(eq(empresas.id, id)).limit(1),
    base
      .select()
      .from(contactos)
      .where(eq(contactos.empresaId, id))
      .orderBy(asc(contactos.creadoEn)),
    base
      .select()
      .from(actividades)
      .where(eq(actividades.empresaId, id))
      .orderBy(desc(actividades.ocurridaEn))
      .limit(LIMITE),
    base
      .select({
        ...getTableColumns(enlacesDemo),
        visitas: count(eventos.id),
        ultimaVisita: max(eventos.ocurridoEn),
      })
      .from(enlacesDemo)
      .leftJoin(eventos, and(eq(eventos.ref, enlacesDemo.codigo), visitaQueCuenta))
      .where(eq(enlacesDemo.empresaId, id))
      .groupBy(enlacesDemo.id)
      .orderBy(desc(enlacesDemo.creadoEn)),
  ]);
  const [encontrada] = empresa;
  return encontrada
    ? { empresa: encontrada, contactos: suyos, actividades: bitacora, enlaces }
    : undefined;
}

export interface DatosEmpresa {
  nombre: string;
  municipio?: string | null;
  sector?: string | null;
  notas?: string | null;
}

export async function crearEmpresa(
  base: Base,
  socioId: string,
  datos: DatosEmpresa,
  ahora = new Date(),
) {
  const id = nuevoId(ahora);
  const fila = { id, ...datos, responsableId: socioId };
  await loteConAuditoria(
    base,
    [base.insert(empresas).values({ ...fila, creadaEn: ahora, actualizadaEn: ahora })],
    [{ socioId, accion: "crear", tabla: "empresas", registroId: id, despues: fila }],
    ahora,
  );
  return id;
}

export type CambiosEmpresa = Partial<
  Pick<
    Empresa,
    "nombre" | "municipio" | "sector" | "notas" | "etapa" | "proximoPaso" | "proximoPasoEn"
  >
>;

/**
 * Cambia una empresa con su auditoría. Un cambio de etapa deja además una actividad en la
 * bitácora; la regla de qué etapa sigue la aplica el servicio con packages/dominio.
 */
export async function actualizarEmpresa(
  base: Base,
  socioId: string,
  empresa: Empresa,
  cambios: CambiosEmpresa,
  ahora = new Date(),
) {
  const { antes, despues } = diferencias(empresa, cambios);
  if (Object.keys(despues).length === 0) return;

  const lote: Parameters<typeof loteConAuditoria>[1] = [
    base
      .update(empresas)
      .set({ ...despues, actualizadaEn: ahora })
      .where(eq(empresas.id, empresa.id)),
  ];
  const entradas: EntradaAuditoria[] = [
    { socioId, accion: "actualizar", tabla: "empresas", registroId: empresa.id, antes, despues },
  ];
  if (cambios.etapa && cambios.etapa !== empresa.etapa) {
    const id = nuevoId(ahora);
    const actividad = {
      id,
      empresaId: empresa.id,
      socioId,
      tipo: "cambio_etapa" as const,
      resumen: `De ${empresa.etapa} a ${cambios.etapa}.`,
      ocurridaEn: ahora,
    };
    lote.push(base.insert(actividades).values({ ...actividad, creadaEn: ahora }));
    entradas.push({ socioId, accion: "crear", tabla: "actividades", registroId: id });
  }
  await loteConAuditoria(base, lote, entradas, ahora);
}

export interface DatosContacto {
  nombre: string;
  cargo?: string | null;
  correo?: string | null;
  whatsapp?: string | null;
  autorizaDatosEn?: Date | null;
}

export async function agregarContacto(
  base: Base,
  socioId: string,
  empresaId: string,
  datos: DatosContacto,
  ahora = new Date(),
) {
  const id = nuevoId(ahora);
  await loteConAuditoria(
    base,
    [base.insert(contactos).values({ id, empresaId, ...datos, creadoEn: ahora })],
    [
      {
        socioId,
        accion: "crear",
        tabla: "contactos",
        registroId: id,
        despues: { empresaId, ...datos },
      },
    ],
    ahora,
  );
  return id;
}

export interface DatosActividad {
  tipo: Exclude<TipoActividad, "cambio_etapa">;
  resumen: string;
  ocurridaEn: Date;
  contactoId?: string | null;
}

export async function registrarActividad(
  base: Base,
  socioId: string,
  empresaId: string,
  datos: DatosActividad,
  ahora = new Date(),
) {
  const id = nuevoId(ahora);
  await loteConAuditoria(
    base,
    [base.insert(actividades).values({ id, empresaId, socioId, ...datos, creadaEn: ahora })],
    [
      {
        socioId,
        accion: "crear",
        tabla: "actividades",
        registroId: id,
        despues: { empresaId, ...datos },
      },
    ],
    ahora,
  );
  return id;
}

/**
 * Supresión a pedido del titular (Ley 1581, D-026). En un solo `batch`: borra la empresa (y en
 * cascada sus contactos, actividades y enlaces), borra sus solicitudes y quita los valores de
 * todos sus registros de auditoría, que quedan solo con ids.
 */
export async function suprimirEmpresa(
  base: Base,
  socioId: string,
  empresaId: string,
  ahora = new Date(),
) {
  // Con subconsultas y no con una lista de ids: D1 acepta máximo 100 parámetros por sentencia.
  const deLaEmpresa = or(
    eq(auditoria.registroId, empresaId),
    inArray(
      auditoria.registroId,
      base.select({ id: contactos.id }).from(contactos).where(eq(contactos.empresaId, empresaId)),
    ),
    inArray(
      auditoria.registroId,
      base
        .select({ id: solicitudes.id })
        .from(solicitudes)
        .where(eq(solicitudes.empresaId, empresaId)),
    ),
    inArray(
      auditoria.registroId,
      base
        .select({ id: actividades.id })
        .from(actividades)
        .where(eq(actividades.empresaId, empresaId)),
    ),
    inArray(
      auditoria.registroId,
      base
        .select({ id: enlacesDemo.id })
        .from(enlacesDemo)
        .where(eq(enlacesDemo.empresaId, empresaId)),
    ),
  );

  await loteConAuditoria(
    base,
    [
      base.update(auditoria).set({ antes: null, despues: null }).where(deLaEmpresa),
      base.delete(solicitudes).where(eq(solicitudes.empresaId, empresaId)),
      base.delete(empresas).where(eq(empresas.id, empresaId)),
    ],
    [{ socioId, accion: "borrar", tabla: "empresas", registroId: empresaId }],
    ahora,
  );
}

/** Solicitudes con el mismo correo o WhatsApp del contacto. */
function mismaPersona(contacto: Contacto) {
  return or(
    contacto.correo ? eq(solicitudes.correo, contacto.correo) : undefined,
    contacto.whatsapp ? eq(solicitudes.whatsapp, contacto.whatsapp) : undefined,
  );
}

/** Las que se borran con el contacto: las de su empresa y las que nadie ha convertido. */
function solicitudesQueSeBorran(contacto: Contacto) {
  const misma = mismaPersona(contacto);
  return misma
    ? and(misma, or(eq(solicitudes.empresaId, contacto.empresaId), isNull(solicitudes.empresaId)))
    : undefined;
}

/**
 * Lo que se borraría al suprimir al contacto, para mostrarlo antes de confirmar, y cuántos
 * registros de otras empresas tienen su mismo correo o WhatsApp (esos no se tocan).
 */
export async function revisarSupresionDeContacto(base: Base, contacto: Contacto) {
  const misma = mismaPersona(contacto);
  const seBorran = solicitudesQueSeBorran(contacto);
  if (!misma || !seBorran) return { solicitudes: [], enOtrasEmpresas: 0 };
  const otroContacto = and(
    ne(contactos.empresaId, contacto.empresaId),
    or(
      contacto.correo ? eq(contactos.correo, contacto.correo) : undefined,
      contacto.whatsapp ? eq(contactos.whatsapp, contacto.whatsapp) : undefined,
    ),
  );
  const [suyas, solicitudesAjenas, contactosAjenos] = await base.batch([
    base
      .select({
        id: solicitudes.id,
        nombre: solicitudes.nombre,
        negocio: solicitudes.negocio,
        estado: solicitudes.estado,
        recibidaEn: solicitudes.recibidaEn,
      })
      .from(solicitudes)
      .where(seBorran)
      .orderBy(desc(solicitudes.recibidaEn)),
    base
      .select({ total: count() })
      .from(solicitudes)
      .where(
        and(misma, isNotNull(solicitudes.empresaId), ne(solicitudes.empresaId, contacto.empresaId)),
      ),
    base.select({ total: count() }).from(contactos).where(otroContacto),
  ]);
  return {
    solicitudes: suyas,
    enOtrasEmpresas: (solicitudesAjenas[0]?.total ?? 0) + (contactosAjenos[0]?.total ?? 0),
  };
}

/**
 * Suprime los datos de una persona sin borrar la empresa (Ley 1581): el contacto, las solicitudes
 * con su mismo correo o WhatsApp que son de esta empresa o que nadie ha convertido, y sus datos en
 * la auditoría. Lo que tenga en otras empresas no se toca: la ficha lo avisa. Las actividades
 * quedan: son notas del equipo y pueden nombrarla; si el titular lo pide, se suprime la empresa.
 */
export async function suprimirContacto(
  base: Base,
  socioId: string,
  contacto: Contacto,
  ahora = new Date(),
) {
  const suyas = solicitudesQueSeBorran(contacto);
  const registros = or(
    eq(auditoria.registroId, contacto.id),
    suyas
      ? inArray(
          auditoria.registroId,
          base.select({ id: solicitudes.id }).from(solicitudes).where(suyas),
        )
      : undefined,
  );
  await loteConAuditoria(
    base,
    [
      base.update(auditoria).set({ antes: null, despues: null }).where(registros),
      ...(suyas ? [base.delete(solicitudes).where(suyas)] : []),
      base.delete(contactos).where(eq(contactos.id, contacto.id)),
    ],
    [{ socioId, accion: "borrar", tabla: "contactos", registroId: contacto.id }],
    ahora,
  );
}

/** Suprime una solicitud, convertida o no, y sus datos en la auditoría (Ley 1581). */
export async function suprimirSolicitud(
  base: Base,
  socioId: string,
  solicitudId: string,
  ahora = new Date(),
) {
  await loteConAuditoria(
    base,
    [
      base
        .update(auditoria)
        .set({ antes: null, despues: null })
        .where(eq(auditoria.registroId, solicitudId)),
      base
        .update(empresas)
        .set({ solicitudOrigenId: null })
        .where(eq(empresas.solicitudOrigenId, solicitudId)),
      base.delete(solicitudes).where(eq(solicitudes.id, solicitudId)),
    ],
    [{ socioId, accion: "borrar", tabla: "solicitudes", registroId: solicitudId }],
    ahora,
  );
}

export const obtenerContacto = (base: Base, id: string) =>
  base.select().from(contactos).where(eq(contactos.id, id)).get();
