// Lo que el CSS no puede hacer solo: deslizar los celulares con el dedo o el mouse, y decir hacia dónde va la
// marca de las pestañas. Elegir una pestaña y traer un celular al tocarlo funcionan sin esto.
const seccion = document.querySelector<HTMLElement>(".ejemplos")!;
const pestanas = seccion.querySelector<HTMLElement>(".pestanas")!;
const lista = seccion.querySelector<HTMLElement>(".lista")!;
const opciones = [...pestanas.querySelectorAll("input")];

const marcada = () => opciones.findIndex((opcion) => opcion.checked);
let actual = marcada();

function anotar() {
  const nueva = marcada();
  if (nueva !== actual) pestanas.dataset["hacia"] = nueva > actual ? "derecha" : "izquierda";
  actual = nueva;
}
pestanas.addEventListener("change", anotar);
// Al volver con «Atrás», el navegador deja marcada la misma pestaña.
addEventListener("pageshow", anotar);

/** Cuántos píxeles hay que mover el dedo para que el celular recorra un lugar completo. */
const RECORRIDO = 260;
/** Menos que esto es un toque; más que MINIMO, un cambio de celular. */
const TEMBLOR = 8;
const MINIMO = 45;

let inicio: number | undefined;
let movido = false;

// Hacia abajo, `touch-action: pan-y` le deja el gesto a la página y el navegador avisa con pointercancel.
lista.addEventListener("pointerdown", (evento) => {
  movido = false;
  const enCelular = (evento.target as Element).closest(".celular");
  if (evento.isPrimary && evento.button === 0 && enCelular) inicio = evento.clientX;
});

addEventListener("pointermove", ({ clientX }) => {
  if (inicio === undefined) return;
  const corrido = clientX - inicio;
  movido ||= Math.abs(corrido) > TEMBLOR;
  if (!movido) return;
  lista.dataset["arrastrando"] = "";
  const arrastre = Math.max(-1, Math.min(1, corrido / RECORRIDO));
  seccion.style.setProperty("--arrastre", String(arrastre));
});

function soltar({ type, clientX }: PointerEvent) {
  if (inicio === undefined) return;
  const corrido = clientX - inicio;
  inicio = undefined;
  delete lista.dataset["arrastrando"];
  seccion.style.removeProperty("--arrastre");
  if (type === "pointercancel" || Math.abs(corrido) < MINIMO) return;
  const total = opciones.length;
  opciones[(actual + (corrido < 0 ? 1 : -1) + total) % total]!.checked = true;
  anotar();
}
addEventListener("pointerup", soltar);
addEventListener("pointercancel", soltar);

// Soltar después de deslizar no es tocar: no abre la demo. Un clic con el teclado trae `detail` en 0 y sí abre.
lista.addEventListener(
  "click",
  (evento) => {
    if (movido && evento.detail > 0) evento.preventDefault();
    movido = false;
  },
  true,
);
