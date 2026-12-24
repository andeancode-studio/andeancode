import { obtenerBase } from "#lib/server/base.ts";
import { bandeja } from "#lib/server/servicios/crm.ts";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ url }) =>
  bandeja(obtenerBase(), url.searchParams.get("estado"));
