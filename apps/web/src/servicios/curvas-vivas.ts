// Las curvas del fondo de los tipos de página. Cada tipo mira un pedazo distinto de la misma cordillera: al
// cambiar de tipo el paisaje corre de lado, y al abrir se levanta. El dedo o el mouse las alza un poco. Solo se
// dibuja mientras algo cambia, y con movimiento reducido queda el SVG quieto.
import { altura } from "../portada/relieve";

const CURVAS = 11;
/** El pedazo de cordillera que se guarda ya calculado, y cada cuánto hay un punto. */
const [DESDE, HASTA, PASO] = [-2.3, 2.1, 0.02];
/** Cuánto de la cordillera se ve a la vez, y cuánto corre de un tipo al otro. */
const [ANCHO, ENTRE] = [1.5, 0.82];

const frenar = (n: number) => 1 - (1 - n) ** 3;

export function curvasVivas(caja: HTMLElement) {
  const lienzo = caja.querySelector("canvas")!;
  const pincel = lienzo.getContext("2d");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)");
  let tabla: Float32Array[] = [];
  let [ancho, alto, cuadro, anterior] = [0, 0, 0, 0];
  let [meta, lugar, abierta] = [0, 0, 1];
  const dedo = { x: 0, y: 0, meta: 0, fuerza: 0 };
  const estilo = getComputedStyle(caja);
  const tono = (nombre: string) => estilo.getPropertyValue(`--color-${nombre}`).trim();

  const activas = () => pincel && !quieto.matches;

  function medir() {
    ancho = lienzo.clientWidth;
    alto = lienzo.clientHeight;
    if (!ancho || !pincel) return;
    const densidad = Math.min(devicePixelRatio, 2);
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round(alto * densidad);
    pincel.setTransform(densidad, 0, 0, densidad, 0, 0);
    pedir();
  }

  function dibujar() {
    const p = pincel!;
    p.clearRect(0, 0, ancho, alto);
    const sube = Math.min(alto * 0.75, ancho * 1.05) * frenar(abierta);
    const puntos = Math.min(120, Math.round(ancho / 5));
    const inicio = DESDE + 0.1 + lugar * ENTRE;
    const tinta = tono("noche-curva");
    let luz: CanvasGradient | undefined;
    if (dedo.fuerza > 0.01) {
      // Cerca del dedo, las curvas toman luz.
      const verde = tono("ladera");
      const opaca = Math.round(dedo.fuerza * 255)
        .toString(16)
        .padStart(2, "0");
      luz = p.createRadialGradient(dedo.x, dedo.y, 0, dedo.x, dedo.y, 190);
      luz.addColorStop(0, verde + opaca);
      luz.addColorStop(1, `${verde}00`);
    }
    p.lineWidth = 1.4;
    for (const [k, curva] of tabla.entries()) {
      const base = alto * (0.5 + (0.62 * k) / (CURVAS - 1));
      p.beginPath();
      for (let i = 0; i <= puntos; i++) {
        const parte = i / puntos;
        const n = (inicio + parte * ANCHO - DESDE) / PASO;
        const j = Math.max(0, Math.min(curva.length - 2, Math.floor(n)));
        const x = parte * ancho;
        const y = base - (curva[j]! + (curva[j + 1]! - curva[j]!) * (n - j)) * sube;
        const cerca = Math.exp(-(((x - dedo.x) / 80) ** 2) - ((y - dedo.y) / 110) ** 2);
        p.lineTo(x, y - 16 * dedo.fuerza * cerca);
      }
      p.strokeStyle = tinta;
      p.stroke();
      if (!luz) continue;
      p.strokeStyle = luz;
      p.stroke();
    }
  }

  function pintar(ahora: number) {
    cuadro = 0;
    const demora = anterior ? Math.min(50, ahora - anterior) : 16;
    const acercar = (de: number, a: number, tiempo: number) => {
      const queda = (de - a) * Math.exp(-demora / tiempo);
      return Math.abs(queda) < 0.002 ? a : a + queda;
    };
    abierta = Math.min(1, abierta + demora / 760);
    lugar = acercar(lugar, meta, 130);
    dedo.fuerza = acercar(dedo.fuerza, dedo.meta, 150);
    dibujar();
    const sigue = abierta < 1 || lugar !== meta || dedo.fuerza !== dedo.meta;
    anterior = sigue ? ahora : 0;
    if (sigue) pedir();
  }

  function pedir() {
    if (!cuadro && ancho && activas()) cuadro = requestAnimationFrame(pintar);
  }

  function empezar() {
    caja.toggleAttribute("data-vivas", Boolean(activas()));
    if (!activas() || tabla.length) return;
    tabla = Array.from({ length: CURVAS }, (_, k) =>
      Float32Array.from({ length: (HASTA - DESDE) / PASO + 1 }, (_, i) =>
        altura(k + 4, DESDE + i * PASO),
      ),
    );
    new ResizeObserver(medir).observe(lienzo);
  }

  caja.addEventListener("pointermove", ({ clientX, clientY, pointerType, buttons }) => {
    if (pointerType !== "mouse" && !buttons) return;
    const { left, top } = lienzo.getBoundingClientRect();
    Object.assign(dedo, { x: clientX - left, y: clientY - top, meta: 1 });
    pedir();
  });
  for (const evento of ["pointerleave", "pointercancel", "pointerup"] as const)
    caja.addEventListener(evento, () => {
      dedo.meta = 0;
      pedir();
    });
  quieto.addEventListener("change", empezar);

  return {
    /** Empieza a dibujar. Calcular las curvas toma unos milisegundos: se hace la primera vez que se ven. */
    empezar,
    /** Lleva el paisaje a un tipo: 0 es el primero. Mientras el dedo arrastra, `lugar` va entre dos. */
    ir(aDonde: number) {
      meta = aDonde;
      pedir();
    },
    /** Levanta las curvas desde cero. */
    abrir(donde: number) {
      meta = lugar = donde;
      abierta = 0;
      pedir();
    },
  };
}
