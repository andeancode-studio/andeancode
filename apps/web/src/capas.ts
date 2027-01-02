// Lo que cubre la página (el menú, la hoja de un tipo y el buscador) se cierra también con «Atrás», y la página
// queda donde estaba. Cada capa deja una entrada en el historial; al cerrarse de otra manera, la quita.

interface Estado {
  capas?: string[];
  [dato: string]: unknown;
}

const abiertas: [nombre: string, dialogo: HTMLDialogElement][] = [];
/** Qué abrió cada capa: ahí vuelve el foco. */
const abridores = new WeakMap<HTMLDialogElement, HTMLElement>();
/** Mientras se va a otro lugar, cerrar no toca el historial. */
let saliendo = false;

export const estado = () => (history.state ?? {}) as Estado;
const enHistorial = () => estado().capas ?? [];

function alCerrar(dialogo: HTMLDialogElement) {
  const lugar = abiertas.findIndex(([, otro]) => otro === dialogo);
  if (lugar < 0) return; // Ya la cerró «Atrás».
  const [[nombre]] = abiertas.splice(lugar, 1) as [[string, HTMLDialogElement]];
  if (!saliendo && enHistorial().includes(nombre)) history.back();
}

/** El navegador devuelve el foco, pero no siempre: Safari no se lo da a lo que se toca, y «Atrás» lo puede perder. */
function devolverFoco(dialogo: HTMLDialogElement) {
  const foco = document.activeElement;
  const perdido = !foco || foco === document.body || dialogo.contains(foco);
  if (saliendo || !perdido) return;
  abridores.get(dialogo)?.focus({ preventScroll: true });
}

/** Abre una capa. `datos` queda en el historial, para poder abrirla igual al volver de otra página. */
export function abrirCapa(
  nombre: string,
  dialogo: HTMLDialogElement,
  abridor?: HTMLElement,
  datos: object = {},
) {
  if (dialogo.open) return;
  if (!abridores.has(dialogo)) {
    dialogo.addEventListener("close", () => {
      alCerrar(dialogo);
      devolverFoco(dialogo);
    });
  }
  abridores.set(dialogo, abridor ?? document.body);
  abiertas.push([nombre, dialogo]);
  const capas = enHistorial();
  if (!capas.includes(nombre)) {
    // Si se llegó por un enlace como `#servicios`, volver a esa entrada movería la página hasta la sección.
    history.replaceState(history.state, "", location.pathname + location.search);
    history.pushState({ ...datos, capas: [...capas, nombre] }, "");
  }
  dialogo.showModal();
}

/** Cambia lo que la capa de encima guarda en el historial, sin agregar otra entrada. */
export const anotarEnCapa = (datos: object) => history.replaceState({ ...estado(), ...datos }, "");

/** Cierra todo y va al enlace. «Atrás» vuelve a la página, no a la capa. */
export function irDesdeCapa(enlace: string) {
  saliendo = true;
  for (const [, dialogo] of abiertas.splice(0).reverse()) dialogo.close();
  history.replaceState(null, ""); // Safari le dejaría a la sección el estado de la capa.
  location.replace(enlace);
  setTimeout(() => (saliendo = false));
}

addEventListener("popstate", () => {
  const quedan = enHistorial();
  for (const [nombre, dialogo] of [...abiertas].reverse()) {
    if (quedan.includes(nombre)) continue;
    abiertas.splice(
      abiertas.findIndex(([, otro]) => otro === dialogo),
      1,
    );
    dialogo.close();
  }
  saltarVacias();
});

/** Al recargar o al ir hacia adelante puede quedar la entrada de una capa que ya no está: se pasa de largo. */
function saltarVacias() {
  const encima = enHistorial().at(-1);
  if (encima && encima !== abiertas.at(-1)?.[0]) history.back();
}
addEventListener("load", saltarVacias);
