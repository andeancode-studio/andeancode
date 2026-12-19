import { z } from "zod";

export const RUTA_SOLICITUD = "/v1/solicitud";
export const RUTA_EVENTO = "/v1/evento";

/** 201 */
export const esquemaCreada = z.object({ id: z.ulid() });

/** 400, 403, 429 y 500. `campos` solo viene en los errores de validación. */
export const esquemaError = z.object({
  error: z.enum(["validacion", "turnstile", "limite", "interno", "no_encontrada", "metodo"]),
  mensaje: z.string(),
  campos: z.record(z.string(), z.array(z.string())).optional(),
});

export type RespuestaCreada = z.infer<typeof esquemaCreada>;
export type RespuestaError = z.infer<typeof esquemaError>;
