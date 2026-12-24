import { fail, redirect } from "@sveltejs/kit";
import { obtenerBase } from "#lib/server/base.ts";
import { directorio, nuevaEmpresa } from "#lib/server/servicios/crm.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = ({ url }) =>
  directorio(obtenerBase(), url.searchParams.get("etapa"));

export const actions: Actions = {
  crear: async ({ request, locals }) => {
    const formulario = await request.formData();
    const resultado = await nuevaEmpresa(obtenerBase(), locals.socio, formulario);
    if (!resultado.ok)
      return fail(400, { ...resultado, nombre: String(formulario.get("nombre") ?? "") });
    redirect(303, `/empresas/${resultado.id}`);
  },
};
