import { prepararInicio } from "#lib/server/servicios/inicio.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ locals }) => prepararInicio(locals.socio);
