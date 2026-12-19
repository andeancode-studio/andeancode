import { z } from "zod";

export const SERVICIOS = ["pagina_web", "aplicacion", "mantenimiento", "otro"] as const;
export const DEMOS = ["musgo", "nacar", "formon"] as const;
export const TIPOS_EVENTO = ["visita_demo", "clic_whatsapp"] as const;

/** Los formularios envían "" en los campos vacíos: para el contrato, vacío es ausente. */
const opcional = <T extends z.ZodType>(esquema: T) =>
  z
    .preprocess(
      (valor: string | undefined) =>
        typeof valor === "string" && valor.trim() === "" ? undefined : valor,
      esquema.optional(),
    )
    .optional();

const texto = (minimo: number, maximo: number, vacio: string) =>
  z.string(vacio).trim().min(minimo, vacio).max(maximo, `Use máximo ${maximo} caracteres.`);

/** Acepta "300 123 4567", "+57 300..." o un número extranjero con "+". Sale en formato E.164. */
const whatsapp = z
  .string("Escriba un número de WhatsApp válido.")
  .transform((valor) => valor.replace(/[\s().-]/g, "").replace(/^(57)?(3\d{9})$/, "+57$2"))
  .pipe(z.string().regex(/^\+[1-9]\d{7,14}$/, "Escriba un número de WhatsApp válido."));

/** Ruta interna, sin dominio ni parámetros: así no se guardan datos personales por accidente. */
const ruta = z
  .string("Falta la página de origen.")
  .max(200, "La ruta es demasiado larga.")
  .regex(/^\/[^\s?#]*$/, "Debe ser una ruta interna que empiece por /.");

/** Código del enlace ?r= que se entrega a cada prospecto. */
export const esquemaRef = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9][a-z0-9-]{2,39}$/, "El código del enlace no es válido.");

/** POST /v1/solicitud: el formulario de contacto. */
export const esquemaSolicitud = z
  .object({
    nombre: texto(2, 100, "Escriba su nombre."),
    negocio: texto(2, 120, "Escriba el nombre de su negocio."),
    correo: opcional(
      z.string().trim().toLowerCase().max(254).pipe(z.email("Escriba un correo válido.")),
    ),
    whatsapp: opcional(whatsapp),
    municipio: texto(2, 80, "Escriba su municipio."),
    servicio: z.enum(SERVICIOS, "Elija un servicio."),
    mensaje: texto(10, 2000, "Cuéntenos un poco más (mínimo 10 caracteres)."),
    pagina_origen: ruta,
    ref: opcional(esquemaRef),
    autoriza_datos: z.literal(true, "Debe autorizar el tratamiento de sus datos."),
    turnstile: z.string("Falta la verificación.").min(1, "Falta la verificación.").max(2048),
  })
  .refine((datos) => Boolean(datos.correo) || Boolean(datos.whatsapp), {
    path: ["correo"],
    message: "Escriba un correo o un WhatsApp para responderle.",
    // Sin esto, Zod omite la regla cuando falla otro campo y la persona corrige en dos tandas.
    when: ({ value }) => {
      const datos = value as { correo?: unknown; whatsapp?: unknown } | null;
      return typeof datos === "object" && datos !== null && !datos.correo && !datos.whatsapp;
    },
  });

/** POST /v1/evento: se envía con navigator.sendBeacon. */
export const esquemaEvento = z
  .object({
    tipo: z.enum(TIPOS_EVENTO),
    ref: opcional(esquemaRef),
    demo: opcional(z.enum(DEMOS)),
    ruta,
  })
  .refine((evento) => evento.tipo !== "visita_demo" || evento.demo !== undefined, {
    path: ["demo"],
    message: "Una visita a una demo debe decir cuál.",
  });

/** Lo que escribe quien llena el formulario. */
export type SolicitudEntrada = z.input<typeof esquemaSolicitud>;
/** Lo que recibe el servidor, ya limpio. */
export type Solicitud = z.output<typeof esquemaSolicitud>;
export type Evento = z.output<typeof esquemaEvento>;
