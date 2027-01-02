// Única lista de secciones: de aquí salen el encabezado, el menú del celular y el pie.
// Al terminar una sección, cambie `lista` a `true`.
import { menor, precios } from "./precios";

interface Seccion {
  id: string;
  nombre: string;
  /** Qué va a encontrar. Sale en el menú del celular. */
  resumen: string;
  titulo: string;
  bloque: string;
  lista: boolean;
}

const masBajo = menor(precios);

const todas: Seccion[] = [
  {
    id: "servicios",
    nombre: "Páginas y precios",
    resumen: masBajo ? `Desde ${masBajo}, según lo que necesite` : "Qué incluye cada una",
    titulo: "¿Para qué quiere su página?",
    bloque: "W4",
    lista: true,
  },
  {
    id: "ejemplos",
    nombre: "Ejemplos",
    resumen: "Tres páginas para abrir y probar",
    titulo: "Tres negocios, tres páginas distintas",
    bloque: "W3",
    lista: true,
  },
  {
    id: "proceso",
    nombre: "Proceso",
    resumen: "Los cinco pasos y cuándo se paga",
    titulo: "Usted sabe qué va a recibir antes de pagar",
    bloque: "W4",
    lista: true,
  },
  {
    id: "nosotros",
    nombre: "Nosotros",
    resumen: "Quiénes le contestan",
    titulo: "Hablemos de su negocio",
    bloque: "W4",
    lista: true,
  },
  {
    id: "contacto",
    nombre: "Contacto",
    resumen: "Cuéntenos qué necesita",
    titulo: "Complete esta frase y escríbanos",
    bloque: "W5",
    lista: false,
  },
];

// Para probar el menú completo antes de W5: PUBLIC_SECCIONES=todas en .env (vea .env.example).
const probando = import.meta.env.PUBLIC_SECCIONES === "todas";

/** Las que se publican. Nunca hay un enlace a una sección que no existe. */
export const secciones = todas.filter(({ lista }) => lista || probando);
