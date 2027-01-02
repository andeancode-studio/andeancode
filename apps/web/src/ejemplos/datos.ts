// Textos de los ejemplos, aprobados en docs/TEXTOS.md. El diseño de cada ficha vive en su página.
import { URL_DEMOS, type DemoConUrl } from "@andeancode/dominio";
import type { IdTipo } from "../datos/servicios";

export interface Ejemplo {
  id: DemoConUrl;
  nombre: string;
  /** Lo que dice la pestaña. */
  tipo: string;
  /** Qué tipo de página es (datos/servicios.ts). */
  pagina: IdTipo;
  /** Lo que haría con un panel, que el ejemplo no trae. */
  conPanel: string;
  /** Color de fondo de la demo: con él se pinta la barra de estado del celular. */
  fondo: string;
  url: string;
  enInicio: { titulo: string; texto: string; aviso?: string };
  /** Título de la ficha en la pestaña del navegador. */
  pestana: string;
  /** Cómo la nombran las otras fichas. */
  enlace: string;
  titular: string;
  entrada: string;
  cierre: { titulo: string; texto: string; mensaje: string };
  /** Fecha de la medición. Sin ella no se publica ninguna cifra. */
  medida?: string;
  fotos: string;
}

const deBanco = "Son de un banco de imágenes. En su página van las de su negocio.";

export const ejemplos: Record<DemoConUrl, Ejemplo> = {
  musgo: {
    id: "musgo",
    nombre: "Musgo",
    tipo: "Glamping",
    pagina: "reservas",
    conPanel: "marcar los días ocupados",
    fondo: "#eef2ec",
    url: URL_DEMOS.musgo,
    enInicio: {
      titulo: "Musgo, un glamping en Guatapé",
      texto: "El huésped ve los días libres y escoge los suyos.",
    },
    pestana: "Musgo, la página de un glamping",
    enlace: "Musgo, para un glamping",
    titular: "Que no le toque contestar «¿hay cupo?»",
    entrada:
      "Musgo es un glamping inventado en Guatapé. Su página muestra el lugar, los días libres y lo que la gente pregunta antes de venir.",
    cierre: {
      titulo: "¿Cuál es la pregunta que más contesta en la semana?",
      texto: "Mándenosla tal como se la escriben. Por ahí empieza su página.",
      mensaje: "Hola. La pregunta que más me hacen es: ",
    },
    medida: "4 de diciembre de 2026",
    fotos: deBanco,
  },
  nacar: {
    id: "nacar",
    nombre: "Nácar",
    tipo: "Dentista",
    pagina: "reservas",
    conPanel: "ver las solicitudes de cita",
    fondo: "#f7f4ef",
    url: URL_DEMOS.nacar,
    enInicio: {
      titulo: "Nácar, un dentista en Rionegro",
      texto: "El paciente entiende el tratamiento y pide la cita.",
    },
    pestana: "Nácar, la página de un dentista",
    enlace: "Nácar, para un dentista",
    titular: "Preguntan cuánto vale y no vuelven",
    entrada:
      "Nácar es un estudio dental inventado en Rionegro. Su página explica el tratamiento, dice desde cuánto cuesta y recibe la solicitud de cita. El precio final lo sigue dando el dentista.",
    cierre: {
      titulo: "¿En qué momento le dejan de contestar?",
      texto:
        "Cuéntenos qué le preguntan justo antes de desaparecer. Ahí es donde su página tiene que ayudar.",
      mensaje: "Hola. Me dejan de contestar cuando preguntan: ",
    },
    fotos: deBanco,
  },
  formon: {
    id: "formon",
    nombre: "Formón",
    tipo: "Muebles",
    pagina: "catalogo",
    conPanel: "cambiar los muebles y los precios",
    fondo: "#f7f7f4",
    url: URL_DEMOS.formon,
    enInicio: {
      titulo: "Formón, un taller en El Retiro",
      texto: "El cliente arma su mueble y el pedido llega completo.",
      aviso: "Fotos generadas con IA.",
    },
    pestana: "Formón, la página de un taller de muebles",
    enlace: "Formón, para un taller de muebles",
    titular: "Que le pidan el mueble con las medidas puestas",
    entrada:
      "Formón es un taller de muebles inventado. Su página le hace al cliente las preguntas de siempre y le entrega al taller un pedido listo para cotizar.",
    cierre: {
      titulo: "¿Qué le toca preguntar antes de dar un precio?",
      texto: "Escríbanos esas preguntas, aunque sea en desorden. Con ellas empezamos su página.",
      mensaje: "Hola. Antes de dar un precio, siempre me toca preguntar: ",
    },
    medida: "21 de diciembre de 2026",
    fotos:
      "Las de los muebles y las maderas son generadas con IA. En su página van las de su negocio.",
  },
};

/** En el orden de las pestañas. */
export const enOrden = [ejemplos.musgo, ejemplos.nacar, ejemplos.formon];
