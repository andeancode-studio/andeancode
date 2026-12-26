import { error, fail, redirect } from "@sveltejs/kit";
import { obtenerBase } from "#lib/server/base.ts";
import {
  apagarEnlace,
  cambiarEtapa,
  editarEmpresa,
  fichaEmpresa,
  fijarProximoPaso,
  nuevaActividad,
  nuevoContacto,
  nuevoEnlace,
  suprimir,
  suprimirPersona,
  type Resultado,
} from "#lib/server/servicios/crm.ts";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const ficha = await fichaEmpresa(obtenerBase(), params.id);
  if (!ficha) error(404, "Esa empresa no existe.");
  return ficha;
};

type Servicio = (
  base: ReturnType<typeof obtenerBase>,
  socio: App.Locals["socio"],
  id: string,
  formulario: FormData,
) => Promise<Resultado>;

/** Cada formulario de la ficha llama a un servicio y responde qué formulario fue. */
const accion =
  (formulario: string, servicio: Servicio, mensaje: string): Actions[string] =>
  async ({ request, params, locals }) => {
    const datos = await request.formData();
    const resultado = await servicio(obtenerBase(), locals.socio, params.id, datos);
    if (!resultado.ok) {
      // Se devuelve lo escrito para que no se pierda cuando hay un error.
      const valores: Record<string, string> = {};
      for (const [campo, valor] of datos) if (typeof valor === "string") valores[campo] = valor;
      return fail(400, { formulario, ...resultado, valores });
    }
    return { formulario, ok: true as const, mensaje };
  };

export const actions: Actions = {
  datos: accion("datos", editarEmpresa, "Datos guardados."),
  etapa: accion("etapa", cambiarEtapa, "Etapa cambiada."),
  proximo: accion("proximo", fijarProximoPaso, "Próximo paso guardado."),
  contacto: accion("contacto", nuevoContacto, "Contacto agregado."),
  actividad: accion("actividad", nuevaActividad, "Actividad registrada."),
  enlace: accion("enlace", nuevoEnlace, "Enlace creado. Cópielo y envíelo al prospecto."),
  apagar: accion("enlace", apagarEnlace, "Enlace desactivado."),
  persona: accion("persona", suprimirPersona, "Se suprimieron los datos de la persona."),
  suprimir: async ({ request, params, locals }) => {
    const resultado = await suprimir(
      obtenerBase(),
      locals.socio,
      params.id,
      await request.formData(),
    );
    if (!resultado.ok) return fail(400, { formulario: "suprimir", ...resultado });
    redirect(303, "/empresas");
  },
};
