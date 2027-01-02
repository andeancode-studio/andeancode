// Escoger un tipo de página. En PC su detalle cambia al lado de la lista. En el celular los detalles pasan a una
// hoja que cubre la pantalla: se deslizan con el dedo o con «Anterior» y «Siguiente», y «Atrás» la cierra.
import { abrirCapa, anotarEnCapa, estado } from "../capas";
import { curvasVivas } from "./curvas-vivas";

const buscar = <E extends HTMLElement>(selector: string) => document.querySelector<E>(selector)!;
const detalles = buscar("[data-detalles]");
const hoja = buscar<HTMLDialogElement>("[data-hoja-tipo]");
const filas = buscar(".filas");
const tarjetas = [...detalles.querySelectorAll<HTMLElement>(".detalle")];
const ids = tarjetas.map(({ dataset }) => dataset["tipo"]!);
const ancha = matchMedia("(min-width: 60rem)");
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const curvas = curvasVivas(detalles);
/** Aquí vuelven los detalles cuando se cierra la hoja. */
const lugar = document.createComment("detalles");
detalles.after(lugar);

let actual = 0;

function mostrar(nuevo: number) {
  if (nuevo !== actual) filas.dataset["hacia"] = nuevo > actual ? "siguiente" : "anterior";
  actual = nuevo;
  for (const [i, tarjeta] of tarjetas.entries()) {
    tarjeta.toggleAttribute("data-esta", i === nuevo);
    tarjeta.removeAttribute("data-llega");
    tarjeta.inert = false;
  }
  for (const fila of filas.querySelectorAll<HTMLElement>("[data-abre]")) {
    if (ancha.matches && fila.dataset["abre"] === ids[nuevo])
      fila.setAttribute("aria-current", "true");
    else fila.removeAttribute("aria-current");
  }
  filas.style.setProperty("--lugar", String(nuevo));
  hoja.style.setProperty("--lugar", String(nuevo));
  hoja.querySelector<HTMLButtonElement>('[data-va="anterior"]')!.disabled = nuevo === 0;
  hoja.querySelector<HTMLButtonElement>('[data-va="siguiente"]')!.disabled =
    nuevo === tarjetas.length - 1;
  curvas.ir(nuevo);
}

/** El foco va al título: el lector de pantalla dice cuál tipo es, y la página no se mueve. */
const enfocar = () =>
  tarjetas[actual]!.querySelector<HTMLElement>("h3")!.focus({ preventScroll: true });

/* ---------- La hoja ---------- */
function abrirHoja(cual: number, abridor?: HTMLElement) {
  hoja.append(detalles);
  mostrar(cual);
  tarjetas[cual]!.scrollTop = 0;
  abrirCapa("tipo", hoja, abridor, { tipo: ids[cual] });
  curvas.empezar();
  curvas.abrir(cual);
  enfocar();
}

hoja.addEventListener("close", () => {
  terminar(false);
  lugar.before(detalles);
});

/** -1, 0 o 1: hacia dónde va el cambio que está en camino. */
let hacia = 0;
/** La tarjeta que llega. Casi siempre es la de al lado. */
let destino = 0;
let fin = 0;

function avanzar(va: number, viene = va) {
  hoja.style.setProperty("--va", String(va));
  hoja.style.setProperty("--viene", String(viene));
}

/** Pone al lado la tarjeta que puede llegar. */
function preparar(sentido: number, cual = actual + sentido) {
  if (sentido === hacia) return;
  terminar(false);
  const llega = tarjetas[cual];
  if (!llega) return;
  hacia = sentido;
  destino = cual;
  hoja.style.setProperty("--salto", String(Math.abs(cual - actual)));
  hoja.dataset["hacia"] = sentido > 0 ? "siguiente" : "anterior";
  llega.scrollTop = 0;
  llega.inert = true;
  llega.setAttribute("data-llega", "");
}

function terminar(cambia: boolean) {
  clearTimeout(fin);
  const nuevo = cambia && hacia ? destino : actual;
  const habia = hacia !== 0;
  hacia = 0;
  delete hoja.dataset["suelta"];
  delete hoja.dataset["hacia"];
  avanzar(0);
  if (!habia) return;
  mostrar(nuevo);
  if (!cambia) return;
  anotarEnCapa({ tipo: ids[nuevo] });
  enfocar();
}

/** Suelta la tarjeta: sigue hasta cambiar, o vuelve a su lugar. */
function soltar(quiere: boolean) {
  const cambia = quiere && hacia !== 0;
  hoja.dataset["suelta"] = cambia ? "sigue" : "vuelve";
  void hoja.offsetWidth; // Aplica el punto de partida antes de la transición.
  avanzar(cambia ? 1 : 0);
  curvas.ir(cambia ? destino : actual);
  fin = window.setTimeout(() => terminar(cambia), quieto.matches ? 0 : cambia ? 530 : 330);
}

function pasar(sentido: number, cual?: number) {
  // Si otro cambio iba en camino, se completa ya: tocar rápido dos veces avanza dos.
  if (hoja.dataset["suelta"]) terminar(hoja.dataset["suelta"] === "sigue");
  preparar(sentido, cual);
  soltar(true);
}

hoja.addEventListener("click", ({ target }) => {
  const va = (target as Element).closest<HTMLElement>("[data-va]")?.dataset["va"];
  if (va === "cerrar") hoja.close();
  else if (va) pasar(va === "siguiente" ? 1 : -1);
});

/* ---------- El dedo ---------- */
/** Menos que esto es un toque. */
const TEMBLOR = 8;
/** Con qué parte del ancho, o a qué velocidad (píxeles por milisegundo), alcanza para cambiar. */
const [ALCANZA, RAPIDO] = [0.28, 0.45];
let inicio: { x: number; y: number; id: number; ancho: number } | undefined;
let arrastra = false;
let ultimo = { x: 0, t: 0, v: 0 };

// Hacia abajo, `touch-action: pan-y` le deja el gesto a la tarjeta y el navegador avisa con pointercancel.
detalles.addEventListener("pointerdown", ({ isPrimary, button, clientX, clientY, pointerId }) => {
  arrastra = false;
  if (!hoja.open || !isPrimary || button) return;
  if (hoja.dataset["suelta"]) terminar(hoja.dataset["suelta"] === "sigue");
  inicio = { x: clientX, y: clientY, id: pointerId, ancho: detalles.clientWidth };
  ultimo = { x: clientX, t: performance.now(), v: 0 };
});

detalles.addEventListener("pointermove", ({ clientX, clientY, pointerId }) => {
  if (!inicio || pointerId !== inicio.id) return;
  const corrido = clientX - inicio.x;
  if (!arrastra) {
    if (Math.abs(corrido) < TEMBLOR || Math.abs(corrido) < Math.abs(clientY - inicio.y)) return;
    arrastra = true;
    // Con la captura, el botón magnético y los enlaces dejan de sentir el dedo.
    detalles.setPointerCapture(pointerId);
  }
  const ahora = performance.now();
  if (ahora > ultimo.t)
    ultimo = { x: clientX, t: ahora, v: (clientX - ultimo.x) / (ahora - ultimo.t) };
  const sentido = corrido < 0 ? 1 : -1;
  const parte = Math.min(1, Math.abs(corrido) / inicio.ancho);
  if (tarjetas[actual + sentido]) {
    preparar(sentido);
    avanzar(parte);
  } else {
    // En el primero y el último no hay más: la tarjeta cede un poco y vuelve.
    terminar(false);
    avanzar((corrido < 0 ? 1 : -1) * parte * 0.18);
  }
  curvas.ir(actual + sentido * parte * (tarjetas[actual + sentido] ? 1 : 0.18));
});

function levantar({ type, clientX, pointerId }: PointerEvent) {
  if (!inicio || pointerId !== inicio.id) return;
  const corrido = clientX - inicio.x;
  const lejos = Math.abs(corrido) / inicio.ancho > ALCANZA;
  const rapido = Math.abs(ultimo.v) > RAPIDO && Math.sign(ultimo.v) === Math.sign(corrido);
  const vuelve = Math.abs(ultimo.v) > RAPIDO && Math.sign(ultimo.v) !== Math.sign(corrido);
  inicio = undefined;
  if (arrastra) soltar(type === "pointerup" && (lejos || rapido) && !vuelve);
}
detalles.addEventListener("pointerup", levantar);
detalles.addEventListener("pointercancel", levantar);

// Soltar después de deslizar no es tocar: no abre un ejemplo ni el correo.
detalles.addEventListener(
  "click",
  (evento) => {
    if (arrastra && evento.detail > 0) {
      evento.preventDefault();
      evento.stopPropagation();
    }
    arrastra = false;
  },
  true,
);

// «Ver más negocios» abre hacia abajo: se corre la tarjeta para mostrarlos, no la página.
for (const mas of detalles.querySelectorAll("details")) {
  mas.addEventListener("toggle", () => {
    if (!mas.open || !hoja.open) return;
    const tarjeta = mas.closest<HTMLElement>(".detalle")!;
    tarjeta.scrollTo({ top: tarjeta.scrollHeight, behavior: quieto.matches ? "auto" : "smooth" });
  });
}

/* ---------- Abrir desde la lista, el buscador, los ejemplos o una ficha ---------- */
const traer = (suave: boolean) =>
  buscar("#servicios").scrollIntoView({
    behavior: suave && !quieto.matches ? "smooth" : "instant",
  });

const filaDe = (id: string) => filas.querySelector<HTMLElement>(`[data-abre="${id}"]`) ?? undefined;

/** Abre un tipo donde corresponde. `lejos` es desde otra parte de la página: en PC hay que llegar a él. */
function abrirTipo(id: string, lejos = false, abridor = filaDe(id)) {
  const cual = ids.indexOf(id);
  if (cual < 0) return;
  // «Pagos en línea» lleva de un tipo a otro: la hoja ya está abierta y pasa como al deslizar.
  if (hoja.open) return cual === actual ? undefined : pasar(Math.sign(cual - actual), cual);
  if (!ancha.matches) return abrirHoja(cual, abridor);
  const desdeOtro = detalles.contains(document.activeElement);
  mostrar(cual);
  if (lejos) traer(true);
  // El enlace que se tocó quedó escondido con su tipo: el foco sigue en el nuevo.
  if (lejos || desdeOtro) enfocar();
}

document.addEventListener("click", (evento) => {
  const enlace = (evento.target as Element).closest<HTMLElement>("[data-abre]");
  if (!enlace || evento.ctrlKey || evento.metaKey || evento.shiftKey) return;
  evento.preventDefault();
  abrirTipo(enlace.dataset["abre"]!, !enlace.closest("#servicios"), enlace);
});

ancha.addEventListener("change", () => {
  if (hoja.open) hoja.close();
  mostrar(actual);
});

// Las curvas se calculan cuando la sección está cerca, no al cargar.
new IntersectionObserver(([aviso], vigia) => {
  if (!aviso!.isIntersecting || !ancha.matches) return;
  curvas.empezar();
  vigia.disconnect();
}).observe(detalles);

mostrar(actual);

// Desde una ficha, `/#pagina-reservas`. Al volver de un ejemplo, la hoja que estaba abierta.
const pedido = /^#pagina-(\w+)$/.exec(location.hash)?.[1];
const guardado = estado()["tipo"];
if (pedido && ids.includes(pedido)) {
  history.replaceState(null, "", location.pathname + location.search);
  traer(false);
  abrirTipo(pedido);
} else if (typeof guardado === "string" && estado().capas?.includes("tipo") && !ancha.matches) {
  abrirTipo(guardado);
}
