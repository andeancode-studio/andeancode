// Única lista de secciones: de aquí salen el encabezado, el menú del celular y el pie.
// Al terminar una sección, cambie `lista` a `true`.
interface Seccion {
  id: string;
  nombre: string;
  titulo: string;
  bloque: string;
  lista: boolean;
}

const todas: Seccion[] = [
  {
    id: "ejemplos",
    nombre: "Ejemplos",
    titulo: "Tres negocios, tres páginas distintas",
    bloque: "W3",
    lista: false,
  },
  {
    id: "servicios",
    nombre: "Servicios",
    titulo: "Lo que su página puede hacer por usted",
    bloque: "W2",
    lista: true,
  },
  {
    id: "proceso",
    nombre: "Proceso",
    titulo: "Usted sabe qué va a recibir antes de pagar",
    bloque: "W4",
    lista: false,
  },
  {
    id: "nosotros",
    nombre: "Nosotros",
    titulo: "Somos dos y vivimos aquí",
    bloque: "W4",
    lista: false,
  },
  {
    id: "contacto",
    nombre: "Contacto",
    titulo: "Complete esta frase y escríbanos",
    bloque: "W5",
    lista: false,
  },
];

// Para probar el menú completo antes de W5: PUBLIC_SECCIONES=todas en .env (vea .env.example).
const probando = import.meta.env.PUBLIC_SECCIONES === "todas";

/** Las que se publican. Nunca hay un enlace a una sección que no existe. */
export const secciones = todas.filter(({ lista }) => lista || probando);
