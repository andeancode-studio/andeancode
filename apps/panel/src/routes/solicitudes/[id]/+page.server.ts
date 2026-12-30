import { error, fail, redirect } from "@sveltejs/kit";
import { obtenerBase } from "#lib/server/base.ts";
import {
  convertir,
  marcarSolicitud,
  suprimirLaSolicitud,
  verSolicitud,
} from "#lib/server/servicios/crm.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const solicitud = await verSolicitud(obtenerBase(), params.id);
  if (!solicitud) error(404, "Esa solicitud no existe.");
  return { solicitud };
};

export const actions: Actions = {
  revisar: async ({ params, locals }) => {
    const resultado = await marcarSolicitud(obtenerBase(), locals.socio, params.id, "revisada");
    if (!resultado.ok) return fail(404, resultado);
    return { ok: true, mensaje: "Quedó como revisada." };
  },
  descartar: async ({ params, locals }) => {
    const resultado = await marcarSolicitud(obtenerBase(), locals.socio, params.id, "descartada");
    if (!resultado.ok) return fail(404, resultado);
    return { ok: true, mensaje: "Quedó descartada." };
  },
  convertir: async ({ params, locals }) => {
    const resultado = await convertir(obtenerBase(), locals.socio, params.id);
    if (!resultado.ok || !resultado.id) return fail(404, resultado);
    redirect(303, `/empresas/${resultado.id}`);
  },
  suprimir: async ({ request, params, locals }) => {
    const resultado = await suprimirLaSolicitud(
      obtenerBase(),
      locals.socio,
      params.id,
      await request.formData(),
    );
    if (!resultado.ok) return fail(400, { suprimir: true, ...resultado });
    redirect(303, "/solicitudes");
  },
};
