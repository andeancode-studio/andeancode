import { describe, expect, it } from "vitest";
import { ETAPAS, ETAPAS_ACTIVAS, ETAPAS_LATERALES, puedePasar } from "../../src/index.ts";

describe("puedePasar", () => {
  it("avanza por el recorrido, también saltando etapas, y no retrocede", () => {
    ETAPAS_ACTIVAS.forEach((desde, i) => {
      ETAPAS_ACTIVAS.forEach((hasta, j) => {
        expect(puedePasar(desde, hasta), `${desde} -> ${hasta}`).toBe(j > i);
      });
    });
  });

  it("permite pausar o descartar desde cualquier otra etapa", () => {
    for (const hasta of ETAPAS_LATERALES) {
      for (const desde of ETAPAS.filter((etapa) => etapa !== hasta)) {
        expect(puedePasar(desde, hasta)).toBe(true);
      }
    }
  });

  it("permite retomar una empresa en pausa o descartada en cualquier etapa activa", () => {
    for (const desde of ETAPAS_LATERALES) {
      for (const hasta of ETAPAS_ACTIVAS) expect(puedePasar(desde, hasta)).toBe(true);
    }
  });

  it("no cuenta como cambio quedarse en la misma etapa", () => {
    for (const etapa of ETAPAS) expect(puedePasar(etapa, etapa)).toBe(false);
  });
});
