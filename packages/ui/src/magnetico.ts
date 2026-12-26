// Efecto magnético de los botones con `data-magnetico`. Aquí solo se mide dónde está el cursor o el
// dedo; el movimiento es CSS (Boton.svelte). Si este archivo no carga, el botón funciona igual.

const quieto = matchMedia("(prefers-reduced-motion: reduce)");
let activo: HTMLElement | null = null;

/** Posición dentro del botón: 0 en el centro, -1 y 1 en los bordes. */
const posicion = (punto: number, inicio: number, largo: number) =>
  Math.max(-1, Math.min(1, ((punto - inicio) / largo) * 2 - 1)).toFixed(3);

function soltar() {
  activo?.removeAttribute("data-iman");
  activo?.style.removeProperty("--iman-x");
  activo?.style.removeProperty("--iman-y");
  activo = null;
}

function seguir(evento: PointerEvent) {
  // Un lápiz que solo pasa por encima cuenta como mouse.
  const toca = evento.pointerType !== "mouse" && evento.buttons > 0;
  const boton =
    evento.target instanceof Element
      ? evento.target.closest<HTMLElement>("[data-magnetico]:not(:disabled)")
      : null;

  if (boton !== activo) soltar();
  if (!boton || quieto.matches) return;

  const { left, top, width, height } = boton.getBoundingClientRect();
  boton.dataset["iman"] = toca ? "toque" : "mouse";
  boton.style.setProperty("--iman-x", posicion(evento.clientX, left, width));
  boton.style.setProperty("--iman-y", posicion(evento.clientY, top, height));
  activo = boton;
}

document.addEventListener("pointermove", seguir, { passive: true });
document.addEventListener("pointerdown", seguir, { passive: true });
// `pointercancel` llega cuando el dedo empieza a desplazar la página.
document.addEventListener("pointercancel", soltar);
document.addEventListener("pointerup", (evento) => {
  if (evento.pointerType !== "mouse") soltar();
});
document.documentElement.addEventListener("pointerleave", soltar);
// Con la rueda, el botón se va de debajo del cursor sin que el mouse se mueva.
document.addEventListener("scroll", soltar, { passive: true });
