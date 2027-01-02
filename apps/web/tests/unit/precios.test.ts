import { afterEach, describe, expect, it, vi } from "vitest";
import { leerPrecio, leerPrecios, menor } from "../../src/datos/precios";
import { desde, textosDePrecio } from "../../src/datos/servicios";

// Cifras inventadas: las reales nunca van en el repositorio (D-039).
const TODOS = {
  PUBLIC_PRECIO_CONOZCAN: "111000",
  PUBLIC_PRECIO_CATALOGO: "222000",
  PUBLIC_PRECIO_RESERVAS: "333000",
  PUBLIC_PRECIO_TIENDA: "4444000",
  PUBLIC_PRECIO_PANEL: "55000",
  PUBLIC_PRECIO_ESENCIAL_MES: "6600",
  PUBLIC_PRECIO_PRIORITARIO_MES: "7700",
};

afterEach(() => vi.restoreAllMocks());

describe("precios", () => {
  it("escribe los miles con punto", () => {
    expect(leerPrecio("6600")).toBe("$6.600");
    expect(leerPrecio(" 111000 ")).toBe("$111.000");
    expect(leerPrecio("4444000")).toBe("$4.444.000");
  });

  it.each([
    undefined,
    "",
    "  ",
    "0",
    "abc",
    "111.000",
    "$111000",
    "-111000",
    "111000 COP",
    "1e6",
    "12",
  ])("no publica «%s»", (valor) => expect(leerPrecio(valor)).toBeUndefined());

  it("con todos, cada uno dice su «desde»", () => {
    const precios = leerPrecios(TODOS);
    const textos = textosDePrecio(precios);
    expect(Object.values(precios).every(Boolean)).toBe(true);
    expect(desde(precios.tienda)).toBe("Desde $4.444.000");
    expect(textos.promesa).toContain("El precio exacto");
    expect(textos.sumarPanel).toBe("Suma desde $55.000");
    expect(textos.alMes("prioritario")).toBe("Desde $7.700 al mes");
    expect(menor(precios)).toBe("$111.000");
  });

  it("sin ninguno, los textos siguen siendo naturales y no queda una cifra", () => {
    const precios = leerPrecios({});
    const { promesa, sumarPanel, panel, alMes } = textosDePrecio(precios);
    const todo = [promesa, sumarPanel, panel, alMes("esencial"), desde(precios.conozcan)];
    expect(todo.join(" ")).not.toMatch(/\$|\d|undefined|desde/i);
    expect(menor(precios)).toBeUndefined();
  });

  it("si falta uno o está mal escrito, solo ese sale sin precio, y avisa sin mostrar el valor", () => {
    const aviso = vi.spyOn(console, "warn").mockImplementation(() => {});
    const precios = leerPrecios({
      ...TODOS,
      PUBLIC_PRECIO_CONOZCAN: "",
      PUBLIC_PRECIO_PANEL: "55.000",
    });
    expect(precios.conozcan).toBeUndefined();
    expect(precios.panel).toBeUndefined();
    expect(precios.catalogo).toBe("$222.000");
    expect(textosDePrecio(precios).sumarPanel).toBe("Tiene un costo adicional");
    expect(menor(precios)).toBe("$222.000");
    expect(aviso).toHaveBeenCalledTimes(1);
    expect(aviso.mock.calls[0]![0]).toContain("PUBLIC_PRECIO_PANEL");
    expect(aviso.mock.calls[0]![0]).not.toContain("55.000");
  });
});
