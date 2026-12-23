import { consultarHoy, formatearFecha, type Base, type Socio } from "@andeancode/db";
import { finDelDiaBogota, haceDias, inicioDelDiaBogota } from "@andeancode/dominio";

/** Días hacia atrás que se miran las visitas a las demos. */
export const DIAS_DE_VISITAS = 7;

/**
 * Pantalla Hoy (P3): lo que el socio debe atender hoy. Los servicios reúnen reglas
 * (packages/dominio) y datos (repos de packages/db); las rutas solo los llaman (D-003).
 */
export async function prepararHoy(base: Base, socio: Socio, ahora = new Date()) {
  const { nuevas, pendientes, visitas } = await consultarHoy(base, {
    finDelDia: finDelDiaBogota(ahora),
    visitasDesde: haceDias(ahora, DIAS_DE_VISITAS),
  });
  const inicioDeHoy = inicioDelDiaBogota(ahora).getTime();

  return {
    nombre: socio.nombre,
    solicitudes: nuevas.map((solicitud) => ({
      ...solicitud,
      recibida: formatearFecha(solicitud.recibidaEn),
    })),
    pendientes: pendientes.map(({ proximoPasoEn, ...empresa }) => ({
      ...empresa,
      // La consulta ya filtra los que no tienen fecha.
      cuando: proximoPasoEn ? formatearFecha(proximoPasoEn) : "",
      vencido: (proximoPasoEn?.getTime() ?? 0) < inicioDeHoy,
    })),
    visitas: visitas.map(({ ultima, ...visita }) => ({
      ...visita,
      ultima: ultima ? formatearFecha(ultima) : "",
    })),
  };
}
