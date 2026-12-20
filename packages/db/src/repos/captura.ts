import type { Evento, Solicitud } from "@andeancode/contracts";
import { ulid } from "ulid";
import type { Base } from "../conexion.ts";
import { eventos, solicitudes } from "../esquema/index.ts";

/**
 * Escrituras del Worker de captura: una sola inserción por petición, sin lecturas (D-007 y
 * D-023). `ahora` llega de afuera para que las pruebas no dependan del reloj.
 */
export async function guardarSolicitud(
  base: Base,
  solicitud: Solicitud,
  ahora = new Date(),
): Promise<string> {
  const id = ulid(ahora.getTime());
  await base.insert(solicitudes).values({
    id,
    nombre: solicitud.nombre,
    negocio: solicitud.negocio,
    correo: solicitud.correo ?? null,
    whatsapp: solicitud.whatsapp ?? null,
    municipio: solicitud.municipio,
    servicio: solicitud.servicio,
    mensaje: solicitud.mensaje,
    paginaOrigen: solicitud.pagina_origen,
    ref: solicitud.ref ?? null,
    // El contrato solo deja pasar `autoriza_datos: true`; aquí queda cuándo se dio (Ley 1581).
    autorizaDatosEn: ahora,
    recibidaEn: ahora,
  });
  return id;
}

export async function guardarEvento(base: Base, evento: Evento, ahora = new Date()) {
  await base.insert(eventos).values({
    id: ulid(ahora.getTime()),
    tipo: evento.tipo,
    demo: evento.demo ?? null,
    ref: evento.ref ?? null,
    ruta: evento.ruta,
    ocurridoEn: ahora,
  });
}
