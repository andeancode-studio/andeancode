import type { SolicitudEntrada } from "../../src/index.ts";

export const solicitudValida: SolicitudEntrada = {
  nombre: "Ana Ríos",
  negocio: "Panadería de prueba",
  correo: "ana@ejemplo.com",
  municipio: "La Ceja",
  servicio: "pagina_web",
  mensaje: "Quiero una página para mi panadería.",
  pagina_origen: "/contacto/",
  autoriza_datos: true,
  turnstile: "token-de-prueba",
};
