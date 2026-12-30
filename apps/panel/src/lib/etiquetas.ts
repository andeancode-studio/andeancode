/** Nombres en pantalla de los valores que se guardan en la base. */
export const ETAPAS_TEXTO: Record<string, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  demo_vista: "Demo vista",
  reunion: "Reunión",
  propuesta: "Propuesta",
  cliente: "Cliente",
  en_pausa: "En pausa",
  descartada: "Descartada",
};

export const SERVICIOS_TEXTO: Record<string, string> = {
  pagina_web: "Página web",
  aplicacion: "Aplicación",
  mantenimiento: "Mantenimiento",
  otro: "Otro",
};

export const ESTADOS_TEXTO: Record<string, string> = {
  nueva: "Nueva",
  revisada: "Revisada",
  convertida: "Convertida en empresa",
  descartada: "Descartada",
};

export const ACTIVIDADES_TEXTO: Record<string, string> = {
  llamada: "Llamada",
  whatsapp: "WhatsApp",
  correo: "Correo",
  visita: "Visita",
  reunion: "Reunión",
  nota: "Nota",
  cambio_etapa: "Cambio de etapa",
};

export const DEMOS_TEXTO: Record<string, string> = {
  musgo: "Musgo",
  nacar: "Nácar",
  formon: "Formón",
};

/** Estilos comunes de formularios, con los tokens de la marca. */
export const CAMPO =
  "mt-1 block w-full rounded-boton border border-tinta-suave bg-papel-alto px-3 py-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arcilla";
export const BOTON =
  "inline-flex min-h-11 items-center rounded-boton bg-monte px-5 font-semibold text-papel-alto hover:bg-monte-oscuro focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-arcilla";
export const BOTON_SECUNDARIO =
  "inline-flex min-h-11 items-center rounded-boton border border-monte px-5 font-semibold text-monte hover:bg-papel-alto focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-arcilla";
export const ENLACE =
  "font-semibold text-monte underline underline-offset-2 hover:text-monte-oscuro focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arcilla";
