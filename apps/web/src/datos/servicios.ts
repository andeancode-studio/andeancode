// Los tipos de página, el panel y el mantenimiento. Un tipo, un precio o una condición se cambia solo aquí
// (D-039). Las cifras salen de precios.ts. Textos aprobados en docs/TEXTOS.md.
import { precios, type Precios } from "./precios";

export type IdTipo = "conozcan" | "catalogo" | "reservas" | "tienda";

export interface Tipo {
  id: IdTipo;
  nombre: string;
  /** Lo que logra, para quien no encuentra su negocio en el buscador. */
  logra: string;
  frase: string;
  /** El mensaje que le llega al dueño. */
  llega: string[];
  incluye: string[];
  noIncluye: string[];
  /** Lo que el panel le permite hacer, si se le puede sumar. */
  panel?: string;
  ejemplos?: { id: "formon" | "musgo" | "nacar"; nombre: string; que: string }[];
  sirve: string[];
  masNegocios: string[];
}

const DOMINIO = "Dominio (sunegocio.com) por un año";
const RENOVAR = "Renovar el dominio cada año";

export const tipos: Tipo[] = [
  {
    id: "conozcan",
    nombre: "Para que lo conozcan",
    logra: "Que lo encuentren y le escriban",
    frase: "El cliente encuentra todo en un enlace, y a usted le llega esto:",
    llega: ["¿Me atienden el sábado?"],
    incluye: ["Sus fotos, su horario y el mapa", "Botón para escribirle o llamarlo", DOMINIO],
    noIncluye: ["Pedidos, reservas ni pagos", RENOVAR],
    sirve: ["restaurantes", "ferreterías", "electricistas", "abogados", "colegios"],
    masNegocios: [
      "Cafés",
      "panaderías",
      "droguerías",
      "plomeros",
      "cerrajeros",
      "jardineros",
      "pintores",
      "contadores",
      "arquitectos",
      "constructoras",
      "talleres de mecánica",
      "jardines infantiles",
      "academias",
      "inmobiliarias",
    ],
  },
  {
    id: "catalogo",
    nombre: "Para mostrar lo que vende",
    logra: "Que escojan y le manden el pedido completo",
    frase: "El cliente escoge, y a usted le llega el pedido completo:",
    llega: ["Quiero la suculenta", "En matera gris"],
    incluye: ["Hasta 20 productos con fotos", DOMINIO],
    noIncluye: ["Pagos en línea", RENOVAR],
    panel: "Un panel para cambiar usted los productos",
    ejemplos: [{ id: "formon", nombre: "Formón", que: "un taller de muebles" }],
    sirve: ["viveros", "pastelerías", "boutiques", "floristerías", "uniformes"],
    masNegocios: [
      "Talleres de muebles",
      "cocinas integrales",
      "cortinas",
      "vidrierías",
      "marqueterías",
      "banquetes",
      "desayunos sorpresa",
      "estampados",
      "imprentas",
      "confecciones",
      "artesanías",
      "queserías",
      "tiendas de mascotas",
    ],
  },
  {
    id: "reservas",
    nombre: "Para recibir reservas o citas",
    logra: "Que le pidan el día o la hora",
    frase: "El cliente escoge día u hora, y a usted le llega:",
    llega: ["Del 24 al 27", "Dos personas"],
    incluye: ["Calendario u horarios", DOMINIO],
    noIncluye: ["Pagos en línea", RENOVAR],
    panel: "Un panel para marcar usted los días ocupados",
    ejemplos: [
      { id: "musgo", nombre: "Musgo", que: "un glamping" },
      { id: "nacar", nombre: "Nácar", que: "un dentista" },
    ],
    sirve: ["barberías", "dentistas", "fincas", "canchas", "veterinarias"],
    masNegocios: [
      "Peluquerías",
      "manicuristas",
      "spas",
      "tatuadores",
      "psicólogos",
      "fisioterapeutas",
      "nutricionistas",
      "glampings",
      "cabañas",
      "hostales",
      "salones de eventos",
      "fotógrafos",
      "paseos en lancha",
      "cabalgatas",
    ],
  },
  {
    id: "tienda",
    nombre: "Para vender y cobrar en línea",
    logra: "Que compren y paguen en la página",
    frase: "El cliente paga en línea, y a usted le llega:",
    llega: ["Pedido pagado", "2 bolsas de café"],
    incluye: [
      "Hasta 20 productos",
      "Pagos con tarjeta, PSE o Nequi",
      "Panel de productos y pedidos",
      DOMINIO,
    ],
    noIncluye: ["Comisión de cada pago", "Alojamiento en internet", RENOVAR],
    sirve: ["ropa", "café", "joyerías", "cosméticos", "regalos"],
    masNegocios: [
      "Zapatos",
      "bolsos",
      "ropa para bebé",
      "miel",
      "chocolates",
      "cerámica",
      "velas",
      "tejidos",
      "plantas de colección",
      "libros",
      "juguetes",
      "repuestos de bicicleta",
      "artículos deportivos",
    ],
  },
];

/** «Desde $…», o el texto para cuando no hay cifra. */
export const desde = (precio: string | undefined, sinPrecio = "Precio por escrito") =>
  precio ? `Desde ${precio}` : sinPrecio;

/** Lo que se dice según los precios que haya. Recibe los precios para poder probar cada caso. */
export function textosDePrecio(con: Precios) {
  const algunTipo = tipos.some(({ id }) => con[id]);
  return {
    promesa: algunTipo
      ? "El precio exacto se lo damos por escrito antes de que pague."
      : "El precio se lo damos por escrito antes de que pague.",
    sumarPanel: con.panel ? `Suma desde ${con.panel}` : "Tiene un costo adicional",
    panel: con.panel
      ? `Se suma al precio: desde ${con.panel}`
      : "Tiene un costo adicional. Se lo cotizamos con su página.",
    alMes: (plan: "esencial" | "prioritario") =>
      con[plan] ? `Desde ${con[plan]} al mes` : "Precio al mes, por escrito",
  };
}

export const textos = textosDePrecio(precios);

/** Aquí va la frase de los impuestos cuando esté definida (D-039). Sale junto a la promesa del precio. */
export const nota: string = "";

export const ALOJAMIENTO_CON_PANEL = "Con panel, el alojamiento en internet lo paga usted.";

export const panel = {
  que: "Es un lugar con clave donde usted cambia fotos, precios o días ocupados.",
  notas: ["El alojamiento en internet lo paga usted.", "Nuestros ejemplos no traen panel."],
};

export const planes = [
  {
    id: "esencial",
    nombre: "Esencial",
    cambios: 2,
    cupo: "2 cambios pequeños al mes",
    respuesta: "Respondemos al siguiente día hábil",
  },
  {
    id: "prioritario",
    nombre: "Prioritario",
    cambios: 6,
    cupo: "6 cambios pequeños al mes",
    respuesta: "Respondemos el mismo día hábil",
  },
] as const;

export const preguntas = [
  {
    pregunta: "¿Qué son el dominio y el alojamiento?",
    respuesta:
      "El dominio es su dirección, como sunegocio.com: queda a su nombre y desde el segundo año lo renueva usted. El alojamiento es el lugar de internet donde está la página, y va incluido, salvo en tiendas, en páginas con panel o si la suya crece mucho.",
  },
  {
    pregunta: "¿Qué sube el precio?",
    respuesta:
      "Más productos, otro idioma, que hagamos las fotos o los textos, o conectar la página con un sistema que usted ya use.",
  },
  {
    pregunta: "¿A dónde llegan los mensajes?",
    respuesta:
      "A su WhatsApp, su correo o su Telegram, ya escritos. En Instagram y Messenger se abre el chat y el cliente escribe.",
  },
  {
    pregunta: "¿Qué es un cambio pequeño?",
    respuesta: "Un texto, una foto, un precio o el horario. Una sección nueva se cotiza aparte.",
  },
  {
    pregunta: "¿Hay copias de seguridad?",
    respuesta:
      "En tiendas y páginas con panel, una cada día. En las demás, una al mes con el plan Esencial o una a la semana con el Prioritario.",
  },
];
