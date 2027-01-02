// El buscador: se escribe o se toca un negocio y salen las páginas que le sirven, cada una con lo que logra.
import { abrirCapa } from "../capas";
import type { Negocio } from "./negocios";

const parte = <E extends HTMLElement>(cual: string) =>
  document.querySelector<E>(`[data-buscador="${cual}"]`)!;
const capa = parte<HTMLDialogElement>("capa");
const campo = capa.querySelector("input")!;
const [borrar, sugeridos, respuesta, titulo, pregunta, aviso] = [
  parte("borrar"),
  parte("sugeridos"),
  parte("respuesta"),
  parte("titulo"),
  parte("pregunta"),
  parte("aviso"),
];
const lista = sugeridos.querySelector("ul")!;
const comunes = [...lista.children];
const opciones = [...respuesta.querySelectorAll<HTMLElement>("[data-opcion]")];

const sinNegocio = pregunta.textContent!;
/** Mientras la persona escribe no se le dice que su negocio no está. */
let pausa = 0;

// La lista de negocios se descarga al abrir, no con la página.
let datos: typeof import("./negocios") | undefined;
const traer = async () => (datos ??= await import("./negocios"));

/** Muestra las páginas de un negocio, o las cuatro si no lo conocemos. */
function responder(negocio?: Negocio) {
  clearTimeout(pausa);
  sugeridos.hidden = true;
  const orden = negocio?.opciones.map(({ tipo }) => tipo) ?? [];
  for (const [i, opcion] of opciones.entries()) {
    const { opcion: tipo, logra } = opcion.dataset;
    const suya = negocio?.opciones.find((otra) => otra.tipo === tipo);
    opcion.hidden = Boolean(negocio && !suya);
    opcion.querySelector("strong")!.textContent = suya?.logra ?? logra!;
    opcion.style.setProperty("--orden", String(suya ? orden.indexOf(suya.tipo) : i));
  }
  const puesto = ({ dataset }: HTMLElement) =>
    orden.findIndex((tipo) => tipo === dataset["opcion"]);
  const enOrden = negocio ? [...opciones].sort((a, b) => puesto(a) - puesto(b)) : opciones;
  respuesta.querySelector("ul")!.append(...enOrden);
  titulo.textContent = negocio ? "¿Qué quiere lograr con su página?" : "No lo tenemos en la lista";
  // Si lo llamó de otra manera, se dice por cuál negocio contestamos.
  pregunta.textContent = negocio ? `Negocio: ${negocio.nombre}` : sinNegocio;
  pregunta.hidden = negocio?.nombre === campo.value;
  parte("escribanos").hidden = Boolean(negocio);
  respuesta.hidden = false;
  borrar.hidden = false;
  capa.scrollTop = 0;
}

function volverAlInicio() {
  respuesta.hidden = true;
  sugeridos.hidden = false;
  borrar.hidden = !campo.value;
  sugeridos.querySelector("p")!.textContent = "O toque uno parecido:";
  lista.replaceChildren(...comunes);
}

const OTRO = "Otro negocio";

function sugerir(encontrados: Negocio[]) {
  respuesta.hidden = true;
  sugeridos.hidden = false;
  borrar.hidden = false;
  sugeridos.querySelector("p")!.textContent = "Toque el suyo:";
  lista.replaceChildren(
    ...[...encontrados.map(({ nombre }) => nombre), OTRO].map((nombre) => {
      const boton = document.createElement("button");
      boton.type = "button";
      boton.dataset["negocio"] = nombre;
      boton.textContent = nombre;
      const item = comunes[0]!.cloneNode() as HTMLElement;
      // Lleva la clase con la que Astro limita los estilos.
      for (const { name } of comunes[0]!.querySelector("button")!.attributes)
        if (name.startsWith("data-astro")) boton.setAttribute(name, "");
      item.append(boton);
      return item;
    }),
  );
}

/** Mientras se escribe salen los que se parecen; si no hay ninguno, al terminar salen las cuatro páginas. */
async function escribir(termino: boolean) {
  clearTimeout(pausa);
  const { buscar, seguro } = await traer();
  const texto = campo.value;
  const encontrados = buscar(texto);
  if (!texto.trim()) volverAlInicio();
  else if (seguro(texto, termino)) responder(seguro(texto, termino));
  else if (encontrados.length) sugerir(encontrados);
  else if (termino) responder();
  else {
    volverAlInicio();
    pausa = window.setTimeout(() => escribir(true), 900);
  }
  aviso.textContent = respuesta.hidden
    ? encontrados.length
      ? `Negocios parecidos: ${encontrados.length}`
      : ""
    : `${opciones.filter(({ hidden }) => !hidden).length} páginas. ${titulo.textContent}`;
}

campo.addEventListener("input", () => escribir(false));
campo.addEventListener("keydown", async (evento) => {
  if (evento.key !== "Enter") return;
  evento.preventDefault();
  await escribir(true);
  // Se va el teclado del celular y quedan a la vista las páginas, o los negocios para escoger.
  if (!respuesta.hidden) titulo.focus({ preventScroll: true });
  else if (campo.value.trim()) lista.querySelector("button")!.focus({ preventScroll: true });
});

lista.addEventListener("click", async ({ target }) => {
  const elegido = (target as Element).closest<HTMLElement>("[data-negocio]")?.dataset["negocio"];
  if (!elegido) return;
  const { negocios } = await traer();
  if (elegido !== OTRO) campo.value = elegido;
  responder(negocios.find((negocio) => negocio.nombre === elegido));
  titulo.focus({ preventScroll: true });
});

borrar.addEventListener("click", () => {
  clearTimeout(pausa);
  campo.value = "";
  volverAlInicio();
  campo.focus();
});

capa.addEventListener("close", () => clearTimeout(pausa));
parte("cerrar").addEventListener("click", () => capa.close());
// En PC, tocar afuera cierra.
capa.addEventListener("click", ({ target }) => {
  if (target === capa) capa.close();
});

parte("abrir").addEventListener("click", () => {
  void traer();
  campo.value = "";
  volverAlInicio();
  abrirCapa("buscador", capa, parte("abrir"));
  capa.scrollTop = 0;
  // Con el dedo no se abre el teclado de una vez: taparía los negocios que se pueden tocar.
  if (matchMedia("(pointer: fine)").matches) campo.focus();
});

// En PC el detalle está detrás: al escoger, el buscador se quita. En el celular queda debajo de la hoja, para
// poder volver y comparar.
respuesta.addEventListener("click", ({ target }) => {
  const enlace = (target as Element).closest("[data-abre]");
  if (enlace && matchMedia("(min-width: 60rem)").matches) capa.close();
});
