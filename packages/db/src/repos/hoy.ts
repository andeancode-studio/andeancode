import { and, asc, count, desc, eq, gte, isNotNull, lt, max, notInArray } from "drizzle-orm";
import type { Base } from "../conexion.ts";
import { empresas, enlacesDemo, eventos, solicitudes } from "../esquema/index.ts";
import { visitaQueCuenta } from "./enlaces.ts";

const LIMITE = 20;

export interface FiltrosHoy {
  /** Lo que vence antes de este instante cuenta como pendiente de hoy. */
  finDelDia: Date;
  /** Las visitas a demos desde este instante. */
  visitasDesde: Date;
}

/**
 * Las tres listas de la pantalla Hoy en un solo viaje a D1 (`batch`), para gastar poco CPU
 * (10 ms por petición en el plan gratuito).
 */
export async function consultarHoy(base: Base, { finDelDia, visitasDesde }: FiltrosHoy) {
  const [nuevas, pendientes, visitas] = await base.batch([
    base
      .select({
        id: solicitudes.id,
        nombre: solicitudes.nombre,
        negocio: solicitudes.negocio,
        municipio: solicitudes.municipio,
        servicio: solicitudes.servicio,
        recibidaEn: solicitudes.recibidaEn,
      })
      .from(solicitudes)
      .where(eq(solicitudes.estado, "nueva"))
      .orderBy(desc(solicitudes.recibidaEn))
      .limit(LIMITE),
    base
      .select({
        id: empresas.id,
        nombre: empresas.nombre,
        etapa: empresas.etapa,
        proximoPaso: empresas.proximoPaso,
        proximoPasoEn: empresas.proximoPasoEn,
      })
      .from(empresas)
      .where(
        and(
          isNotNull(empresas.proximoPasoEn),
          lt(empresas.proximoPasoEn, finDelDia),
          notInArray(empresas.etapa, ["descartada", "en_pausa"]),
        ),
      )
      .orderBy(asc(empresas.proximoPasoEn))
      .limit(LIMITE),
    base
      .select({
        empresaId: empresas.id,
        nombre: empresas.nombre,
        visitas: count(eventos.id),
        ultima: max(eventos.ocurridoEn),
      })
      .from(eventos)
      .innerJoin(enlacesDemo, eq(enlacesDemo.codigo, eventos.ref))
      .innerJoin(empresas, eq(empresas.id, enlacesDemo.empresaId))
      .where(and(visitaQueCuenta, gte(eventos.ocurridoEn, visitasDesde)))
      .groupBy(empresas.id)
      .orderBy(desc(max(eventos.ocurridoEn)))
      .limit(LIMITE),
  ]);
  return { nuevas, pendientes, visitas };
}
