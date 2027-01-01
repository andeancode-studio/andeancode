// El calendario de la ficha de Musgo: se toca el día de llegada y el de salida, y el mensaje cambia. Sin
// JavaScript se ve la estadía que viene escogida.
const dias = [...document.querySelectorAll<HTMLButtonElement>(".calendario button")];
const SEMANA = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

let llegada = 24;
let salida: number | undefined = 27;

const numero = (dia: HTMLButtonElement) => Number(dia.dataset["dia"]);
const ocupados = dias.filter((dia) => dia.disabled).map(numero);
/** El calendario empieza en domingo. */
const fecha = (dia: number) => `${SEMANA[(dia - numero(dias[0]!)) % 7]} ${dia} ene`;
/** Hasta qué día se puede quedar: el primero ocupado sirve de salida, porque esa noche ya no la usa. */
const tope = () => ocupados.find((dia) => dia > llegada) ?? Infinity;

function escribir(dato: string, texto: string) {
  for (const lugar of document.querySelectorAll(`[data-${dato}]`)) lugar.textContent = texto;
}

function pintar() {
  for (const dia of dias) {
    const n = numero(dia);
    const punta = n === llegada || n === salida;
    const rango = salida !== undefined && n > llegada && n < salida;
    const soloSalida = ocupados.includes(n) && (salida === undefined ? n === tope() : n === salida);
    const ocupado = ocupados.includes(n) && !soloSalida;
    dia.disabled = ocupado;
    dia.classList.toggle("ocupado", ocupado);
    dia.classList.toggle("punta", punta);
    dia.classList.toggle("rango", rango);
    dia.setAttribute("aria-pressed", String(punta || rango));
    const nota = ocupado ? ", ocupado" : soloSalida ? ", solo para salir" : "";
    dia.setAttribute("aria-label", `${n} de enero${nota}`);
  }
  const cuantas = salida === undefined ? 0 : salida - llegada;
  const noches = `${cuantas} ${cuantas === 1 ? "noche" : "noches"}`;
  escribir("llegada", fecha(llegada));
  escribir("salida", salida === undefined ? "por escoger" : fecha(salida));
  escribir("noches", cuantas ? noches : "Toque la salida");
  escribir("estadia", cuantas ? `(${noches})` : "");
}

for (const dia of dias) {
  dia.addEventListener("click", () => {
    const n = numero(dia);
    if (salida === undefined && n > llegada && n <= tope()) salida = n;
    // Un día en que solo se puede salir no sirve para llegar.
    else if (!ocupados.includes(n)) [llegada, salida] = [n, undefined];
    pintar();
  });
}
