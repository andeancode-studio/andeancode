// El calendario de la ficha de Musgo: se toca el día de llegada y el de salida, y el mensaje cambia. Sin
// JavaScript se ve la estadía que viene escogida.
const dias = [...document.querySelectorAll<HTMLButtonElement>(".calendario button")];
const SEMANA = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"];

let llegada: number | undefined = 24;
let salida: number | undefined = 27;

const numero = (dia: HTMLButtonElement) => Number(dia.dataset["dia"]);
/** El calendario empieza en domingo. */
const fecha = (dia: number) => `${SEMANA[(dia - numero(dias[0]!)) % 7]} ${dia} ene`;
const hayOcupado = (desde: number, hasta: number) =>
  dias.some((dia) => dia.disabled && numero(dia) > desde && numero(dia) < hasta);

function escribir(dato: string, texto: string) {
  for (const lugar of document.querySelectorAll(`[data-${dato}]`)) lugar.textContent = texto;
}

function pintar() {
  for (const dia of dias) {
    const n = numero(dia);
    const punta = n === llegada || n === salida;
    const rango = llegada !== undefined && salida !== undefined && n > llegada && n < salida;
    dia.classList.toggle("punta", punta);
    dia.classList.toggle("rango", rango);
    dia.setAttribute("aria-pressed", String(punta || rango));
  }
  if (llegada === undefined) return;
  escribir("llegada", fecha(llegada));
  escribir("salida", salida === undefined ? "por escoger" : fecha(salida));
  const noches = salida === undefined ? 0 : salida - llegada;
  escribir("noches", noches ? `${noches} ${noches === 1 ? "noche" : "noches"}` : "Toque la salida");
}

for (const dia of dias) {
  dia.addEventListener("click", () => {
    const n = numero(dia);
    // Empieza de nuevo si ya había una estadía, si va hacia atrás o si en medio hay un día ocupado.
    const empieza =
      llegada === undefined || salida !== undefined || n <= llegada || hayOcupado(llegada, n);
    if (empieza) [llegada, salida] = [n, undefined];
    else salida = n;
    pintar();
  });
}
