import { obtenerBase } from "#lib/server/base.ts";
import { prepararHoy } from "#lib/server/servicios/hoy.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ locals }) => prepararHoy(obtenerBase(), locals.socio);
