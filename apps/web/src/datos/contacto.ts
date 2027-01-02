export const correo = "andeancode.estudio@gmail.com";

// Mientras la empresa no tenga número (D-012), los botones de WhatsApp no aparecen.
const numero = import.meta.env.PUBLIC_WHATSAPP;
export const whatsapp = numero ? `https://wa.me/${numero}` : undefined;

/** Por dónde nos escriben hoy: completa «Preguntar por …». */
export const medio = whatsapp ? "WhatsApp" : "correo";
export const textoEscribir = whatsapp ? "Escribir por WhatsApp" : "Escribirnos por correo";

/** El enlace para escribirnos con el mensaje ya empezado: por WhatsApp si hay número, y si no, por correo. */
export const escribir = (mensaje: string, asunto = "Quiero una página") =>
  whatsapp
    ? `${whatsapp}?text=${encodeURIComponent(mensaje)}`
    : `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(mensaje)}`;
