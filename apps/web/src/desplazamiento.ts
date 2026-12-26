// Cuánto ha bajado la persona, sin los saltos de la barra del navegador del celular.
//
// Cuando esa barra se esconde a mitad de un gesto, Chrome en Android le resta a scrollY casi lo mismo que
// mide la barra, para que el contenido no salte bajo el dedo. Al volver la barra, lo suma. Leído directo,
// parece que la persona cambió de dirección. Aquí se corrige de dos maneras:
//
// 1. Se suma lo que la barra dejó libre: si scrollY baja lo mismo que crece la pantalla, nada cambia.
// 2. Por si el navegador avisa las dos cosas en momentos distintos, queda una holgura del tamaño de la
//    barra: para retroceder hay que superarla, y se sigue desde ahí sin salto.
//
// En PC la barra no se esconde: mide 0 y el resultado es scrollY.

/** Mide en píxeles el alto con la barra a la vista (100svh) y, en el borde, lo que mide la barra. */
const regla = document.createElement("div");
regla.className = "medida-barra";
document.body.append(regla);

const pantalla = window.visualViewport;
type Aviso = (bajado: number, corrido: number) => void;
const avisar: Aviso[] = [];
let barra = 0;
let altoMenor = 0;
let bajado = Math.max(0, scrollY);
let corrido = 0;
let ultimoScroll = -Infinity;
let anterior = 0;
let cuadro = 0;

/** Cuánto de la barra está escondido ahora. */
function escondida() {
  const alto = pantalla ? pantalla.height * pantalla.scale : altoMenor;
  return Math.max(0, Math.min(barra, alto - altoMenor));
}

function cambiar(bajadoNuevo: number, corridoNuevo: number) {
  if (bajadoNuevo === bajado && corridoNuevo === corrido) return;
  bajado = bajadoNuevo;
  corrido = corridoNuevo;
  for (const funcion of avisar) funcion(bajado, corrido);
}

function mover() {
  const real = Math.max(0, scrollY); // En iPhone el rebote de arriba da valores negativos.
  // Cerca de arriba se suma menos, para que arriba del todo dé 0.
  const suma = Math.min(real, escondida());
  const minimo = real + suma;
  cambiar(Math.max(minimo, Math.min(bajado, minimo + barra)), suma);
  if (!real && bajado && !cuadro) cuadro = requestAnimationFrame(asentar);
}

/** Arriba del todo, lo que quede de la holgura se cierra suave hasta 0. */
function asentar(ahora: number) {
  cuadro = 0;
  const demora = anterior ? Math.min(ahora - anterior, 50) : 16;
  anterior = 0;
  if (scrollY > 0 || !bajado) return;
  // Con la barra escondida, puede que la persona siga bajando: espera a que se quede quieta.
  if (!escondida() || ahora - ultimoScroll > 150) {
    const queda = bajado * Math.exp(-demora / 80);
    cambiar(queda < 0.5 ? 0 : queda, corrido);
  }
  anterior = ahora;
  if (bajado) cuadro = requestAnimationFrame(asentar);
}

function medir() {
  altoMenor = regla.clientHeight;
  barra = regla.offsetHeight - altoMenor;
  mover();
}

/**
 * Llama a `funcion` cada vez que cambia lo que la persona ha bajado, y devuelve el valor de ahora.
 * `corrido` es para lo que se queda fijo arriba: al esconderse la barra, el borde de la página sube en la
 * pantalla, y hay que bajar el dibujo esos píxeles para que tampoco salte.
 */
export function alDesplazar(funcion: Aviso) {
  avisar.push(funcion);
  return bajado;
}

medir();
addEventListener("resize", medir);
pantalla?.addEventListener("resize", mover);
addEventListener(
  "scroll",
  () => {
    ultimoScroll = performance.now();
    mover();
  },
  { passive: true },
);
