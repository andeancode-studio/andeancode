export const correo = "andeancode.estudio@gmail.com";

// Mientras la empresa no tenga número (D-012), los botones de WhatsApp no aparecen.
const numero = import.meta.env.PUBLIC_WHATSAPP;
export const whatsapp = numero ? `https://wa.me/${numero}` : undefined;
