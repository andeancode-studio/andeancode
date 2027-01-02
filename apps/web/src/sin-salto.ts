// Tocar una opción nunca mueve la página. El botón de opción está escondido, y al tocar su rótulo el navegador
// le da el foco y desplaza la página hasta él. Aquí se hace lo mismo sin ese salto.
document.addEventListener("click", (evento) => {
  const rotulo = evento.target instanceof Element && evento.target.closest("label[for]");
  const opcion = rotulo && document.getElementById(rotulo.getAttribute("for")!);
  if (!(opcion instanceof HTMLInputElement) || opcion.type !== "radio") return;
  if (evento.defaultPrevented) return;
  evento.preventDefault();
  opcion.focus({ preventScroll: true });
  if (opcion.checked) return;
  opcion.checked = true;
  opcion.dispatchEvent(new Event("change", { bubbles: true }));
});
