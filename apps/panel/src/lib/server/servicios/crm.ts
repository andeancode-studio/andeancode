import {
  actualizarEmpresa,
  agregarContacto,
  cambiarEstadoSolicitud,
  convertirSolicitud,
  crearEmpresa,
  crearEnlace,
  desactivarEnlace,
  formatearFecha,
  listarEmpresas,
  listarSolicitudes,
  obtenerContacto,
  obtenerEmpresa,
  obtenerSolicitud,
  registrarActividad,
  revisarSupresionDeContacto,
  suprimirContacto,
  suprimirEmpresa,
  suprimirSolicitud,
  type Base,
  type EstadoSolicitud,
  type Socio,
} from "@andeancode/db";
import { ESTADOS_SOLICITUD, TIPOS_ACTIVIDAD } from "@andeancode/db/esquema";
import {
  aHoraBogota,
  codigoParaEmpresa,
  desdeHoraBogota,
  ETAPAS,
  puedePasar,
  URL_DEMOS,
  urlDelEnlace,
  type DemoConUrl,
  type Etapa,
} from "@andeancode/dominio";
import { z } from "zod";

/**
 * Casos de uso del CRM (P4). Validan lo que llega de los formularios y aplican las reglas de
 * packages/dominio; los repos de packages/db guardan cada cambio con su auditoría (D-003).
 */

export type Resultado =
  { ok: true; id?: string } | { ok: false; errores: Record<string, string[]> };

/** Un campo vacío o ausente se guarda como nulo. */
const vacioANulo = (valor: unknown) =>
  valor === undefined || (typeof valor === "string" && valor.trim() === "") ? null : valor;
const opcional = (maximo: number) =>
  z.preprocess(
    vacioANulo,
    z.string().trim().max(maximo, `Use máximo ${maximo} caracteres.`).nullable(),
  );
const obligatorio = (minimo: number, maximo: number, mensaje: string) =>
  z.string(mensaje).trim().min(minimo, mensaje).max(maximo, `Use máximo ${maximo} caracteres.`);
const fechaBogota = z.preprocess(
  vacioANulo,
  z
    .string()
    .nullable()
    .transform((valor, contexto) => {
      if (valor === null) return null;
      const fecha = desdeHoraBogota(valor);
      if (!fecha) contexto.addIssue({ code: "custom", message: "Escriba una fecha válida." });
      return fecha;
    }),
);

const esquemaEmpresa = z.object({
  nombre: obligatorio(2, 120, "Escriba el nombre de la empresa."),
  municipio: opcional(80),
  sector: opcional(80),
  notas: opcional(2000),
});

const esquemaProximoPaso = z.object({
  proximoPaso: opcional(200),
  proximoPasoEn: fechaBogota,
});

const esquemaContacto = z.object({
  nombre: obligatorio(2, 100, "Escriba el nombre."),
  cargo: opcional(80),
  correo: z.preprocess(
    vacioANulo,
    z.string().trim().toLowerCase().max(254).pipe(z.email("Escriba un correo válido.")).nullable(),
  ),
  whatsapp: z.preprocess(
    (valor) =>
      typeof valor === "string" ? valor.replace(/[\s().-]/g, "") || null : (valor ?? null),
    z
      .string()
      .transform((valor) => valor.replace(/^(57)?(3\d{9})$/, "+57$2"))
      // Un número de Colombia (+57) solo vale como celular: 10 dígitos que empiezan por 3.
      .pipe(
        z
          .string()
          .regex(/^(\+573\d{9}|\+(?!57)[1-9]\d{7,14})$/, "Escriba un número de WhatsApp válido."),
      )
      .nullable(),
  ),
  autoriza: z.preprocess((valor) => valor === "on", z.boolean()),
});

const TIPOS_MANUALES = TIPOS_ACTIVIDAD.filter((tipo) => tipo !== "cambio_etapa") as [
  Exclude<(typeof TIPOS_ACTIVIDAD)[number], "cambio_etapa">,
  ...Exclude<(typeof TIPOS_ACTIVIDAD)[number], "cambio_etapa">[],
];

const esquemaActividad = z.object({
  tipo: z.enum(TIPOS_MANUALES, "Elija el tipo de actividad."),
  resumen: obligatorio(2, 1000, "Escriba qué pasó."),
  ocurridaEn: fechaBogota,
});

const leer = (formulario: FormData) => Object.fromEntries(formulario);
const errores = (error: z.ZodError) =>
  z.flattenError(error).fieldErrors as Record<string, string[]>;

// --- Solicitudes ---------------------------------------------------------------------------

export const esEstado = (valor: string | null): valor is EstadoSolicitud =>
  (ESTADOS_SOLICITUD as readonly string[]).includes(valor ?? "");

export async function bandeja(base: Base, estado: string | null) {
  const filtro = esEstado(estado) ? estado : undefined;
  const filas = await listarSolicitudes(base, filtro);
  return {
    estado: filtro ?? null,
    solicitudes: filas.map((fila) => ({ ...fila, recibida: formatearFecha(fila.recibidaEn) })),
  };
}

export async function verSolicitud(base: Base, id: string) {
  const solicitud = await obtenerSolicitud(base, id);
  return solicitud && { ...solicitud, recibida: formatearFecha(solicitud.recibidaEn) };
}

export async function marcarSolicitud(
  base: Base,
  socio: Socio,
  id: string,
  estado: "revisada" | "descartada",
): Promise<Resultado> {
  const solicitud = await obtenerSolicitud(base, id);
  if (!solicitud) return { ok: false, errores: { solicitud: ["La solicitud ya no existe."] } };
  await cambiarEstadoSolicitud(base, socio.id, solicitud, estado);
  return { ok: true };
}

export async function convertir(base: Base, socio: Socio, id: string): Promise<Resultado> {
  const solicitud = await obtenerSolicitud(base, id);
  if (!solicitud) return { ok: false, errores: { solicitud: ["La solicitud ya no existe."] } };
  if (solicitud.empresaId) return { ok: true, id: solicitud.empresaId };
  return { ok: true, id: await convertirSolicitud(base, socio.id, solicitud) };
}

// --- Empresas ------------------------------------------------------------------------------

export const esEtapa = (valor: string | null): valor is Etapa =>
  (ETAPAS as readonly string[]).includes(valor ?? "");

export async function directorio(base: Base, etapa: string | null) {
  const filtro = esEtapa(etapa) ? etapa : undefined;
  return { etapa: filtro ?? null, empresas: await listarEmpresas(base, filtro) };
}

export async function nuevaEmpresa(
  base: Base,
  socio: Socio,
  formulario: FormData,
): Promise<Resultado> {
  const datos = esquemaEmpresa.safeParse(leer(formulario));
  if (!datos.success) return { ok: false, errores: errores(datos.error) };
  return { ok: true, id: await crearEmpresa(base, socio.id, datos.data) };
}

export async function fichaEmpresa(base: Base, id: string) {
  const ficha = await obtenerEmpresa(base, id);
  if (!ficha) return undefined;
  const { empresa } = ficha;
  // Lo que se borraría con cada persona, para mostrarlo antes de confirmar (D-034).
  const contactos = await Promise.all(
    ficha.contactos.map(async (contacto) => {
      const { solicitudes, enOtrasEmpresas } = await revisarSupresionDeContacto(base, contacto);
      return {
        ...contacto,
        supresion: {
          enOtrasEmpresas,
          solicitudes: solicitudes.map((solicitud) => ({
            ...solicitud,
            recibida: formatearFecha(solicitud.recibidaEn),
          })),
        },
      };
    }),
  );
  return {
    ...ficha,
    contactos,
    empresa: {
      ...empresa,
      proximoPasoLocal: empresa.proximoPasoEn ? aHoraBogota(empresa.proximoPasoEn) : "",
    },
    etapasPosibles: ETAPAS.filter((etapa) => puedePasar(empresa.etapa, etapa)),
    actividades: ficha.actividades.map((actividad) => ({
      ...actividad,
      cuando: formatearFecha(actividad.ocurridaEn),
    })),
    enlaces: ficha.enlaces.map((enlace) => ({
      ...enlace,
      url: enlace.demo ? urlDelEnlace(enlace.demo, enlace.codigo) : null,
      ultimaVisitaTexto: enlace.ultimaVisita ? formatearFecha(enlace.ultimaVisita) : null,
    })),
  };
}

async function conEmpresa(
  base: Base,
  id: string,
  accion: (
    empresa: NonNullable<Awaited<ReturnType<typeof obtenerEmpresa>>>["empresa"],
  ) => Promise<Resultado>,
): Promise<Resultado> {
  const ficha = await obtenerEmpresa(base, id);
  if (!ficha) return { ok: false, errores: { empresa: ["La empresa ya no existe."] } };
  return accion(ficha.empresa);
}

export const editarEmpresa = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const datos = esquemaEmpresa.safeParse(leer(formulario));
    if (!datos.success) return { ok: false, errores: errores(datos.error) };
    await actualizarEmpresa(base, socio.id, empresa, datos.data);
    return { ok: true };
  });

export const cambiarEtapa = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const etapa = formulario.get("etapa");
    if (typeof etapa !== "string" || !esEtapa(etapa) || !puedePasar(empresa.etapa, etapa)) {
      // D-016 y D-022: en el recorrido solo se avanza.
      return { ok: false, errores: { etapa: ["Esa etapa no sigue a la actual."] } };
    }
    await actualizarEmpresa(base, socio.id, empresa, { etapa });
    return { ok: true };
  });

export const fijarProximoPaso = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const datos = esquemaProximoPaso.safeParse(leer(formulario));
    if (!datos.success) return { ok: false, errores: errores(datos.error) };
    await actualizarEmpresa(base, socio.id, empresa, datos.data);
    return { ok: true };
  });

export const nuevoContacto = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const datos = esquemaContacto.safeParse(leer(formulario));
    if (!datos.success) return { ok: false, errores: errores(datos.error) };
    const { autoriza, ...contacto } = datos.data;
    await agregarContacto(base, socio.id, empresa.id, {
      ...contacto,
      // Solo si la persona autorizó, y desde hoy (Ley 1581).
      autorizaDatosEn: autoriza ? new Date() : null,
    });
    return { ok: true };
  });

export const nuevaActividad = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const datos = esquemaActividad.safeParse(leer(formulario));
    if (!datos.success) return { ok: false, errores: errores(datos.error) };
    await registrarActividad(base, socio.id, empresa.id, {
      ...datos.data,
      ocurridaEn: datos.data.ocurridaEn ?? new Date(),
    });
    return { ok: true };
  });

export const suprimir = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    // Sin diálogos de JavaScript: se confirma escribiendo el nombre de la empresa.
    if (String(formulario.get("confirmacion") ?? "").trim() !== empresa.nombre) {
      return { ok: false, errores: { confirmacion: ["Escriba el nombre exacto para confirmar."] } };
    }
    await suprimirEmpresa(base, socio.id, empresa.id);
    return { ok: true };
  });

const DEMOS_CON_URL = Object.keys(URL_DEMOS) as [DemoConUrl, ...DemoConUrl[]];

const esquemaEnlace = z.object({ demo: z.enum(DEMOS_CON_URL, "Elija una demo.") });

/** Un enlace `?r=` nuevo para enviar al prospecto (P5). */
export const nuevoEnlace = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const datos = esquemaEnlace.safeParse(leer(formulario));
    if (!datos.success) return { ok: false, errores: errores(datos.error) };
    await crearEnlace(base, socio.id, {
      empresaId: empresa.id,
      demo: datos.data.demo,
      codigo: () => codigoParaEmpresa(empresa.nombre),
    });
    return { ok: true };
  });

/** Desactiva un enlace, por ejemplo si se reenvió a otra persona. */
export const apagarEnlace = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa) => {
    const enlace = String(formulario.get("enlace") ?? "");
    if (!(await desactivarEnlace(base, socio.id, empresa.id, enlace))) {
      return { ok: false, errores: { enlace: ["Ese enlace no existe o ya está desactivado."] } };
    }
    return { ok: true };
  });

const confirma = (formulario: FormData, nombre: string) =>
  String(formulario.get("confirmacion") ?? "").trim() === nombre.trim();

/** Suprime a una persona de la empresa sin borrar la empresa (Ley 1581). */
export const suprimirPersona = (base: Base, socio: Socio, id: string, formulario: FormData) =>
  conEmpresa(base, id, async (empresa): Promise<Resultado> => {
    const contacto = await obtenerContacto(base, String(formulario.get("contacto") ?? ""));
    if (!contacto || contacto.empresaId !== empresa.id) {
      return { ok: false, errores: { contacto: ["Ese contacto ya no existe."] } };
    }
    if (!confirma(formulario, contacto.nombre)) {
      return { ok: false, errores: { confirmacion: ["Escriba el nombre exacto para confirmar."] } };
    }
    await suprimirContacto(base, socio.id, contacto);
    return { ok: true };
  });

/** Suprime una solicitud, convertida o no (Ley 1581). Se confirma con el nombre de la persona. */
export async function suprimirLaSolicitud(
  base: Base,
  socio: Socio,
  id: string,
  formulario: FormData,
): Promise<Resultado> {
  const solicitud = await obtenerSolicitud(base, id);
  if (!solicitud) return { ok: false, errores: { solicitud: ["La solicitud ya no existe."] } };
  if (!confirma(formulario, solicitud.nombre)) {
    return { ok: false, errores: { confirmacion: ["Escriba el nombre exacto para confirmar."] } };
  }
  await suprimirSolicitud(base, socio.id, solicitud.id);
  return { ok: true };
}
