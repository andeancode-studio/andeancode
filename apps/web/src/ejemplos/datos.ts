// Textos de los ejemplos, aprobados en docs/TEXTOS.md. El diseño de cada ficha vive en su página.
import { URL_DEMOS, type DemoConUrl } from "@andeancode/dominio";

export interface Ejemplo {
  id: DemoConUrl;
  nombre: string;
  /** Lo que dice la pestaña. */
  tipo: string;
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
    fondo: "#eef2ec",
    url: URL_DEMOS.musgo,
    enInicio: {
      titulo: "Musgo, un glamping en Guatapé",
      texto:
        "¿Hay cupo para el puente? El huésped lo mira en el calendario, donde los días ocupados salen tachados. Escoge los suyos y a usted le llega el mensaje con fechas, noches y personas.",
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
    fondo: "#f7f4ef",
    url: URL_DEMOS.nacar,
    enInicio: {
      titulo: "Nácar, un dentista en Rionegro",
      texto:
        "Explicar un implante por WhatsApp no es fácil. Esta página lo arma pieza por pieza, dice desde cuánto cuesta y recibe la solicitud de cita con día y hora.",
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
    fondo: "#f7f7f4",
    url: URL_DEMOS.formon,
    enInicio: {
      titulo: "Formón, un taller en El Retiro",
      texto:
        "«Me cotiza un comedor». ¿De qué tamaño? ¿En qué madera? ¿Para dónde? La página hace esas preguntas y el pedido le llega completo.",
      aviso: "Las fotos de los muebles son generadas con IA.",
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
