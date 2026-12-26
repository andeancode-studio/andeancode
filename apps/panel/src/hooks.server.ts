import { dev } from "$app/env";
import {
  ACCESS_AUD,
  ACCESS_CORREOS,
  ACCESS_EQUIPO,
  ACCESS_MODO_DESARROLLO,
} from "$app/env/private";
import { identificarSocio } from "@andeancode/db";
import { error } from "@sveltejs/kit";
import type { Handle } from "@sveltejs/kit/hooks";
import { CABECERA_ACCESS, crearVerificador, type Identidad } from "#lib/server/acceso.ts";
import { obtenerBase } from "#lib/server/base.ts";

// `dev` es false en todo lo que se construye: esta puerta no existe en producción.
const modoDesarrollo = dev && ACCESS_MODO_DESARROLLO === "true";

let verificar: ReturnType<typeof crearVerificador> | undefined;

async function identificar(peticion: Request): Promise<Identidad | null> {
  if (modoDesarrollo) return { correo: "desarrollo@localhost" };
  verificar ??= crearVerificador({
    equipo: ACCESS_EQUIPO,
    audiencia: ACCESS_AUD,
    correos: ACCESS_CORREOS,
  });
  return verificar(peticion.headers.get(CABECERA_ACCESS));
}

export const handle: Handle = async ({ event, resolve }) => {
  const identidad = await identificar(event.request);
  if (!identidad) error(403, "No tiene acceso al panel.");
  const socio = await identificarSocio(obtenerBase(), identidad.correo);
  if (!socio.activo) error(403, "No tiene acceso al panel.");
  event.locals.socio = socio;

  const respuesta = await resolve(event);
  respuesta.headers.set("Cache-Control", "private, no-store");
  respuesta.headers.set("X-Content-Type-Options", "nosniff");
  respuesta.headers.set("X-Robots-Tag", "noindex, nofollow");
  respuesta.headers.set("Referrer-Policy", "same-origin");
  return respuesta;
};
