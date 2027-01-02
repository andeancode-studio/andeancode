// La portada en movimiento. Dibuja en un canvas la montaña de relieve.ts, en la caja `.montana` de
// Portada.astro. Solo trabaja cuando algo cambia: la entrada, el dedo o el desplazamiento.
import { alDesplazar } from "../desplazamiento";
import {
  ALTO,
  altura,
  bajada,
  BORDES,
  cercania,
  CIMA,
  CIMA_DORADA,
  color,
  CURVAS,
  LUZ,
  opacidadLinea,
  SOL,
  VERTICES,
} from "./relieve";

type Color = [number, number, number];

const raiz = document.documentElement;
const portada = document.querySelector<HTMLElement>(".portada")!;
const buscar = <E extends HTMLElement>(clase: string) => portada.querySelector<E>(clase)!;
const [fondo, muro, escena, texto, montana] = [
  ".fondo",
  ".muro",
  ".escena",
  ".texto",
  ".montana",
].map(buscar) as [HTMLElement, HTMLElement, HTMLElement, HTMLElement, HTMLElement];
const lienzo = buscar<HTMLCanvasElement>("canvas");
const enero = portada.querySelector<SVGElement>(".enero")!;
const pincel = lienzo.getContext("2d");
/** Se apaga si la persona pide movimiento reducido con la página abierta. */
let activa = true;
const quieto = matchMedia("(prefers-reduced-motion: reduce)");
const vertical = matchMedia("(orientation: portrait)");
const ladoALado = matchMedia("(min-width: 48rem) and (orientation: landscape)");

/* Tiempos de la entrada, en segundos. Termina antes de 5 (WCAG 2.2.2). */
const TRAZO = 1.25;
const APERTURA = { empieza: 0.85, entreCurvas: 0.05, dura: 1.05 };
const AMANECE = { empieza: 1.7, dura: 1 };
const ONDA = 1.95;
const FIN = 4.3;
/** Cuánto se acerca la montaña al bajar. */
const ACERCA = 16;

/* Cuentas cortas */
const limitar = (n: number) => Math.max(0, Math.min(1, n));
const tramo = (n: number, desde: number, hasta: number) => limitar((n - desde) / (hasta - desde));
const mezclar = (a: number, b: number, n: number) => a + (b - a) * n;
const frenar = (n: number) => 1 - (1 - n) ** 3;
const acelerarYFrenar = (n: number) => (n < 0.5 ? 4 * n ** 3 : 1 - (2 - 2 * n) ** 3 / 2);
const campana = (n: number) => Math.exp(-n * n);

/* Colores: los de los tokens. */
const estilo = getComputedStyle(portada);
const leer = (nombre: string): Color => {
  const hex = estilo.getPropertyValue(`--color-${nombre}`).trim();
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Color;
};
const [noche, ladera, claro, oro, amanecer] = [
  "noche",
  "ladera",
  "noche-tinta",
  "oro",
  "amanecer",
].map(leer) as [Color, Color, Color, Color, Color];
const tonos = { ladera, oro, amanecer };
const rgb = ([r, g, b]: Color, opacidad = 1) => `rgba(${r}, ${g}, ${b}, ${opacidad})`;
const entre = (a: Color, b: Color, n: number) =>
  rgb(a.map((v, i) => Math.round(mezclar(v, b[i]!, n))) as Color);

/* Medidas, en píxeles de CSS. Cambian solo si cambia el tamaño. */
let ancho = 0;
let alto = 0;
let x0 = 0;
let base = 0;
let escala = 1;
let paso = 0;
let trazo = 0;
let largo = 0;
let xs: number[] = [];
let curvas: Float32Array[] = [];

/* Nitidez: 0 es la completa. Solo baja, y solo si el celular no alcanza. */
const NITIDEZ = [1, 0.75, 0.6];
let nivel = 0;
let demorados = 0;

/* Lo que se mueve */
let segundos = 0;
let anterior = 0;
let cuadro = 0;
let bajado = 0;
let corrido = 0;
let ultimoScroll = -Infinity;
/** `x` y `y`: dónde está el dedo o el mouse. `fuerza` persigue a `meta`; `efecto` es lo que se dibuja. */
const dedo = { x: 0, y: 0, meta: 0, fuerza: 0, efecto: 0 };
/** Dónde empezó el toque, y si va de lado: así no se confunde con bajar la página. */
const toque = { x: 0, y: 0, deLado: false };

function medir() {
  const marco = portada.getBoundingClientRect();
  const caja = montana.getBoundingClientRect();
  const medidas = getComputedStyle(montana);
  ancho = lienzo.clientWidth;
  alto = lienzo.clientHeight;
  escala = caja.width;
  x0 = caja.left - marco.left;
  base = caja.bottom - marco.top;
  paso = (Number(medidas.getPropertyValue("--paso")) / 1000) * escala;
  trazo = (Number(medidas.getPropertyValue("--trazo")) / 1000) * escala;
  largo = "retiene" in portada.dataset ? portada.offsetHeight - fondo.offsetHeight : 0;

  const densidad = Math.min(devicePixelRatio, 2) * NITIDEZ[nivel]!;
  lienzo.width = Math.round(ancho * densidad);
  lienzo.height = Math.round(alto * densidad);
  pincel!.setTransform(densidad, 0, 0, densidad, 0, 0);
  pincel!.lineJoin = pincel!.lineCap = "round";

  // Un punto cada 3 píxeles o más, y siempre en los vértices del logo para no redondear los picos.
  const desde = Math.max(BORDES[0], -x0 / escala);
  const hasta = Math.min(BORDES[1], (ancho - x0) / escala);
  const cuantos = Math.round(Math.min(ancho / 3, 280) / (nivel ? 1.5 : 1));
  const parejos = Array.from(
    { length: cuantos + 1 },
    (_, i) => desde + ((hasta - desde) * i) / cuantos,
  );
  xs = [...parejos, ...VERTICES.filter((x) => x > desde && x < hasta)].sort((a, b) => a - b);
  curvas = Array.from({ length: CURVAS }, (_, curva) =>
    Float32Array.from(xs, (x) => altura(curva, x) * escala),
  );
}

/** Lo que el dedo o el mouse levanta la curva en ese punto. */
const levantar = (x: number, cerca: number) =>
  dedo.efecto && campana((x - dedo.x) / (ancho * 0.08 + 34)) * dedo.efecto * (16 + 20 * cerca);

/** Pasa por los puntos de una curva, del borde `desde` al borde `hasta` (0 a 1 es el logo). */
function recorrer(curva: number, baja: number, desde: number, hasta: number) {
  const cerca = cercania(curva);
  const hayOnda = curva > 0 && segundos > ONDA && segundos < FIN;
  const cima = x0 + CIMA * escala;
  const y = curvas[curva]!;
  let ultimoX = 0;
  let ultimoY = 0;
  for (let i = 0; i < xs.length; i++) {
    const u = xs[i]!;
    if (u < desde) continue;
    const x = x0 + u * escala;
    let sube = y[i]! + levantar(x, cerca);
    if (hayOnda) {
      const lejos = Math.abs(x - cima);
      const llega = ONDA + curva * 0.075 + (lejos / ancho) * 0.55;
      sube += 13 * campana((segundos - llega) / 0.2) * campana(lejos / (escala * 0.9));
    }
    if (u > hasta) {
      // El trazo se corta en el punto exacto, no en el siguiente.
      const parte = (x0 + hasta * escala - ultimoX) / (x - ultimoX);
      pincel!.lineTo(x0 + hasta * escala, mezclar(ultimoY, base + baja - sube, parte));
      break;
    }
    ultimoX = x;
    ultimoY = base + baja - sube;
    pincel!.lineTo(x, ultimoY);
  }
}

function dibujarCielo(avance: number, acerca: number) {
  const luz = frenar(tramo(segundos, AMANECE.empieza, AMANECE.empieza + AMANECE.dura));
  if (!luz) return;
  const p = pincel!;
  p.save();
  // Sale y se oculta subiendo y bajando, no con transparencia: a medias, el dorado se ve café. Al bajar
  // crece menos que la montaña, para que siga siendo cielo y no una mancha.
  const oculta = tramo(avance, 0.25, 0.65);
  const crece = (escala / Math.sqrt(acerca)) * mezclar(0.45, 1, luz) * (1 - oculta);
  if (!crece) return p.restore();
  p.translate(x0 + SOL.x * escala, base - mezclar(-0.15, SOL.y, luz) * escala);
  p.scale(SOL.ancho * crece, SOL.alto * crece);
  p.globalAlpha = limitar(luz * 3);
  const brillo = p.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [donde, tono, opacidad] of LUZ) brillo.addColorStop(donde, rgb(tonos[tono], opacidad));
  p.fillStyle = brillo;
  p.fillRect(-1, -1, 2, 2);
  p.restore();
}

/** Abre un hueco con la forma de la montaña: por ahí se ven las páginas. */
function abrirMontana() {
  const p = pincel!;
  p.globalCompositeOperation = "destination-out";
  p.fillStyle = "#000";
  p.beginPath();
  recorrer(0, 0, 0, 1);
  p.lineTo(x0 + escala * 1.12, base + alto * 2);
  p.lineTo(x0 - escala * 0.5, base + alto * 2);
  p.fill();
  p.globalCompositeOperation = "source-over";
}

function dibujarCurvas(avance: number, acerca: number) {
  const p = pincel!;
  const { empieza, entreCurvas, dura } = APERTURA;
  const fuera = alto - base + ALTO * escala + 40;
  for (let curva = 0; curva < CURVAS; curva++) {
    const cerca = cercania(curva);
    const sale = empieza + curva * entreCurvas;
    const abierta = frenar(tramo(segundos, sale, sale + dura));
    if (!abierta) break;
    // Al bajar, las de adelante caen primero.
    const espera = 0.1 * (1 - cerca);
    const cae = tramo(avance, espera, espera + 0.34) ** 1.6 * fuera;
    if (cae >= fuera) continue;
    p.beginPath();
    recorrer(curva, bajada(curva) * paso * abierta + cae, ...BORDES);
    if (curva) {
      p.globalAlpha = opacidadLinea(curva) * abierta;
      p.strokeStyle = rgb(claro);
      p.lineWidth = 2 / Math.sqrt(acerca);
      p.stroke();
    }
    p.lineTo(ancho * 2, base + alto * 2);
    p.lineTo(-ancho, base + alto * 2);
    p.globalAlpha = limitar(abierta * 4);
    p.fillStyle = entre(noche, ladera, color(curva) * abierta);
    p.fill();
  }
}

function dibujarLogo(avance: number, acerca: number) {
  const p = pincel!;
  const dibujado = acelerarYFrenar(limitar(segundos / TRAZO));
  const encendida = frenar(tramo(segundos, AMANECE.empieza, AMANECE.empieza + 0.9));
  // Al acercarse, la línea crece un poco y se desvanece.
  const grosor = (trazo * Math.min(acerca, 2.2)) / acerca;
  p.globalAlpha = 1 - tramo(avance, 0.55, 0.85);
  p.strokeStyle = rgb(claro);
  p.lineWidth = grosor;
  p.beginPath();
  recorrer(0, 0, 0, dibujado);
  p.stroke();
  if (!encendida) return;
  p.strokeStyle = rgb(oro);
  p.lineWidth = grosor * 1.15;
  p.beginPath();
  recorrer(
    0,
    0,
    mezclar(CIMA, CIMA_DORADA[0], encendida),
    mezclar(CIMA, CIMA_DORADA[1], encendida),
  );
  p.stroke();
}

/** Dibuja un cuadro. `avance` va de 0, arriba, a 1, cuando se ven todas las páginas. */
function dibujar(avance: number) {
  const p = pincel!;
  const acerca = ACERCA ** avance;
  const foco = { x: x0 + CIMA * escala, y: base - 0.42 * ALTO * escala };
  p.globalAlpha = 1;
  p.fillStyle = rgb(noche);
  p.fillRect(0, 0, ancho, alto);
  p.save();
  p.translate(mezclar(foco.x, ancho / 2, tramo(avance, 0, 0.7)), foco.y + corrido);
  p.scale(acerca, acerca);
  p.translate(-foco.x, -foco.y);
  dibujarCielo(avance, acerca);
  if (avance) abrirMontana();
  dibujarCurvas(avance, acerca);
  dibujarLogo(avance, acerca);
  p.restore();
}

/** Si varios cuadros seguidos se demoran, baja la nitidez. Una sola pausa no cuenta. */
function cuidarFluidez(demora: number) {
  demorados = demora > 24 ? demorados + 1 : Math.max(0, demorados - 1);
  if (demorados < 6 || nivel === NITIDEZ.length - 1) return;
  nivel++;
  demorados = 0;
  medir();
}

function pintar(ahora: number) {
  cuadro = 0;
  const demora = anterior ? ahora - anterior : 0;
  cuidarFluidez(demora);
  // Una pausa del celular no se salta un pedazo de la entrada.
  if (segundos < FIN) segundos += Math.min(demora, 50) / 1000;
  dedo.fuerza = mezclar(dedo.meta, dedo.fuerza, Math.exp(-demora / 150));
  if (Math.abs(dedo.meta - dedo.fuerza) < 0.004) dedo.fuerza = dedo.meta;

  const avance = largo ? limitar(bajado / largo) : 0;
  // Al bajar se apaga según el avance, no con el tiempo: más lento de lo que sube la montaña, así la cima
  // nunca retrocede.
  dedo.efecto = dedo.fuerza * (1 - tramo(avance, 0, 0.15));
  muro.style.visibility = avance ? "visible" : "";
  lienzo.style.visibility = avance < 1 ? "" : "hidden";
  // El texto se desvanece antes de que la montaña lo toque: lado a lado, apenas empieza a crecer.
  const visible = 1 - (ladoALado.matches ? tramo(avance, 0.04, 0.2) : tramo(avance, 0.3, 0.45));
  texto.style.opacity = String(visible);
  texto.style.pointerEvents = visible ? "" : "none";
  enero.style.opacity = String(1 - tramo(avance, 0, 0.08));
  if (avance) muro.style.setProperty("--avance", avance.toFixed(3));
  muro.style.translate = `0 ${corrido}px`;
  if (avance < 1) dibujar(avance);
  raiz.dataset["montana"] = "viva";

  if (segundos >= FIN) traerPaginas();
  // Al bajar sigue un instante más: así mide la demora entre cuadros y puede ajustar la nitidez.
  const sigue = segundos < FIN || dedo.fuerza !== dedo.meta || ahora - ultimoScroll < 150;
  anterior = sigue ? ahora : 0;
  if (sigue) pedir();
}

function pedir() {
  if (!cuadro && activa) cuadro = requestAnimationFrame(pintar);
}

/** Copia las páginas del grupo que sirve: de celular en vertical, de computador en horizontal. */
function traerPaginas() {
  const forma = vertical.matches ? "vertical" : "horizontal";
  if (muro.dataset["forma"] === forma) return;
  const grupo = portada.querySelector<HTMLTemplateElement>(`[data-muro="${forma}"]`)!;
  muro.dataset["forma"] = forma;
  muro.replaceChildren(grupo.content.cloneNode(true));
}

function acomodar() {
  if (!activa) return;
  const cabe = escena.offsetHeight <= parseFloat(getComputedStyle(escena).minHeight) + 1;
  portada.toggleAttribute("data-retiene", cabe && CSS.supports("overflow", "clip"));
  if (muro.dataset["forma"]) traerPaginas();
  medir();
  pedir();
}

/** Deja la montaña quieta hasta que se recargue la página. */
function apagar() {
  activa = false;
  cancelAnimationFrame(cuadro);
  cuadro = 0;
  delete raiz.dataset["montana"];
  delete portada.dataset["retiene"];
  for (const parte of [lienzo, muro, texto, enero]) parte.removeAttribute("style");
}

if (!pincel) apagar();
else if (!quieto.matches) {
  // La entrada se ve una vez: no al volver, ni si la página abre más abajo, ni si llegó tarde.
  if (raiz.dataset["montana"] !== "entra" || scrollY > 0) segundos = FIN;
  lienzo.style.display = "block";
  // Avisa al empezar y si cambian la pantalla o la letra, pero no cuando el celular esconde su barra:
  // la escena se mide en svh.
  new ResizeObserver(acomodar).observe(escena);
  bajado = alDesplazar((ahora, corridoAhora) => {
    bajado = ahora;
    corrido = corridoAhora;
    if (scrollY > portada.offsetHeight) return;
    ultimoScroll = performance.now();
    traerPaginas();
    pedir();
  });
  portada.addEventListener("pointerdown", ({ clientX, clientY }) => {
    Object.assign(toque, { x: clientX, y: clientY, deLado: false });
  });
  portada.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    // Al desplazar la página, el navegador avisa de un mouse que sigue en el mismo lugar.
    const seMovio = clientX !== dedo.x || clientY !== dedo.y;
    dedo.x = clientX;
    dedo.y = clientY;
    const aLoAncho = Math.abs(clientX - toque.x);
    toque.deLado ||= aLoAncho > 10 && aLoAncho > Math.abs(clientY - toque.y);
    // Solo con la portada arriba. Más abajo la montaña está ampliada y cada píxel se nota mucho.
    if (scrollY > 0 || !seMovio || (pointerType !== "mouse" && !toque.deLado)) return;
    dedo.meta = 1;
    pedir();
  });
  for (const evento of ["pointerleave", "pointercancel", "pointerup"] as const) {
    portada.addEventListener(evento, () => {
      dedo.meta = 0;
      pedir();
    });
  }
  // Si el navegador guardó la página a mitad de la entrada, al volver ya está terminada.
  addEventListener("pageshow", ({ persisted }) => {
    if (persisted) segundos = FIN;
    pedir();
  });
}
quieto.addEventListener("change", () => {
  if (quieto.matches) apagar();
});
