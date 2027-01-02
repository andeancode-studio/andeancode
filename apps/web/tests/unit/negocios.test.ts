import { describe, expect, it } from "vitest";
import { buscar, comunes, negocios } from "../../src/servicios/negocios";

const primero = (texto: string) => buscar(texto)[0]?.nombre;

describe("negocios", () => {
  it("cada uno tiene dos o tres páginas posibles, sin repetir", () => {
    for (const { nombre, opciones } of negocios) {
      expect(opciones.length, nombre).toBeGreaterThanOrEqual(2);
      expect(opciones.length, nombre).toBeLessThanOrEqual(3);
      // Contestan «¿Qué quiere lograr?».
      for (const { logra } of opciones) expect(logra, nombre).toMatch(/^Que .{10,60}$/);
    }
    expect(new Set(negocios.map(({ nombre }) => nombre)).size).toBe(negocios.length);
  });

  it("los seis que se tocan existen y se encuentran a sí mismos", () => {
    expect(comunes).toHaveLength(6);
    for (const nombre of comunes) expect(primero(nombre)).toBe(nombre);
  });

  it("cada negocio se encuentra por su nombre y por sus otros nombres", () => {
    for (const { nombre, alias } of negocios)
      for (const texto of [nombre, ...alias])
        expect(
          buscar(texto).map((negocio) => negocio.nombre),
          texto,
        ).toContain(nombre);
  });
});

describe("buscar", () => {
  it.each([
    ["Tengo una inmobiliaria", "Inmobiliaria"],
    ["inmoviliaria", "Inmobiliaria"],
    ["inmo", "Inmobiliaria"],
    ["vendo arepas", "Arepas"],
    ["varberia", "Barbería"],
    ["sapateria", "Zapatería"],
    ["peluqeria", "Peluquería"],
    ["resturante", "Restaurante"],
    ["floristetia", "Floristería"],
    ["soy dentista", "Dentista"],
    ["odontologo", "Dentista"],
    ["restaurante de comida china", "Restaurante"],
    ["finca", "Finca de recreo"],
    ["uñas", "Uñas"],
    ["café", "Cafetería"],
    ["vendo café tostado", "Café tostado"],
    ["ropa", "Tienda de ropa"],
    ["peluquería canina", "Peluquería de mascotas"],
    ["muebles", "Taller de muebles"],
  ])("«%s» encuentra %s", (texto, nombre) => expect(primero(texto)).toBe(nombre));

  it("una inmobiliaria ve las tres páginas que le sirven", () => {
    const [inmobiliaria] = buscar("inmobiliaria");
    expect(inmobiliaria!.opciones.map(({ tipo }) => tipo)).toEqual([
      "conozcan",
      "catalogo",
      "reservas",
    ]);
  });

  it("nunca muestra la lista completa", () => {
    expect(buscar("")).toEqual([]);
    expect(buscar("tengo un negocio")).toEqual([]);
    for (const letra of "abcdefghijklmnopqrstuvwxyz")
      expect(buscar(letra).length).toBeLessThanOrEqual(5);
  });

  it("lo que no conoce no lo inventa", () => {
    expect(buscar("submarinos")).toEqual([]);
    expect(buscar("astrología")).toEqual([]);
  });
});
