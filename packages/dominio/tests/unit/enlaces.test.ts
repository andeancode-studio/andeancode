import { describe, expect, it } from "vitest";
import {
  baseDelCodigo,
  codigoParaEmpresa,
  PATRON_CODIGO,
  sufijoAlAzar,
  urlDelEnlace,
} from "../../src/enlaces.ts";

describe("enlaces ?r=", () => {
  it.each([
    ["Panadería La Espiga", "panaderia-la-espiga"],
    ["  Café & Té Ñoño  ", "cafe-te-nono"],
    ["Clínica Odontológica del Oriente Antioqueño", "clinica-odontologica-del"],
    ["!!", "demo"],
  ])("arma la base de %s", (nombre, base) => {
    expect(baseDelCodigo(nombre)).toBe(base);
  });

  it("siempre cumple el patrón del contrato", () => {
    for (const nombre of ["Panadería La Espiga", "x", "----a----", "Ö".repeat(80)]) {
      expect(codigoParaEmpresa(nombre)).toMatch(PATRON_CODIGO);
    }
  });

  it("usa un sufijo de 4 caracteres sin letras confusas", () => {
    expect(sufijoAlAzar(() => new Uint8Array([0, 31, 32, 255]))).toBe("a9a9");
    expect(sufijoAlAzar()).toMatch(/^[a-km-np-z2-9]{4}$/);
  });

  it("arma la dirección con el código", () => {
    expect(urlDelEnlace("nacar", "panaderia-la-espiga-a9a9")).toBe(
      "https://demo-nacar.andeancode.workers.dev/?r=panaderia-la-espiga-a9a9",
    );
  });
});
