import { describe, expect, it } from "vitest";
import { tipos } from "../../src/datos/servicios";
import { buscar, comunes, negocios, seguro } from "../../src/servicios/negocios";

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

  it("a cada negocio que nombra un tipo, el buscador le ofrece ese tipo", () => {
    for (const { id, sirve, masNegocios } of tipos)
      for (const texto of [...sirve, ...masNegocios])
        expect(
          buscar(texto)[0]?.opciones.map(({ tipo }) => tipo),
          texto,
        ).toContain(id);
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
    ["mueble", "Taller de muebles"],
    ["clase", "Clases particulares"],
    ["carne", "Carnicería"],
    ["postre", "Pastelería"],
    ["drogeria", "Droguería"],
    ["hamburgeseria", "Comidas rápidas"],
    ["electric", "Electricista"],
    ["coleg", "Colegio"],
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

describe("seguro", () => {
  it.each([
    ["inmobiliaria", "Inmobiliaria"],
    ["restaurante", "Restaurante"],
    ["soy odontólogo", "Dentista"],
    ["ganaderia", "Ganadería"],
    ["lapidas", "Mármol y granito"],
  ])("«%s» se contesta sin esperar Enter", (texto, nombre) =>
    expect(seguro(texto, false)?.nombre).toBe(nombre),
  );

  it.each([
    ["finca", "Finca de recreo"],
    ["ropa", "Tienda de ropa"],
    ["cuido perros", "Guardería de mascotas"],
    ["guardería de mascotas", "Guardería de mascotas"],
    ["arriendo de maquinaria", "Alquiler de maquinaria"],
    ["diseño grafico", "Diseño gráfico"],
  ])("«%s» se contesta con Enter", (texto, nombre) => {
    expect(seguro(texto, true)?.nombre).toBe(nombre);
  });

  it.each(["tienda", "taller", "agua", "inmo", "resturante", "venta de tractores", ""])(
    "«%s» no alcanza: se muestra la lista",
    (texto) => expect(seguro(texto, true)).toBeUndefined(),
  );

  it("cada negocio se contesta a sí mismo", () => {
    for (const negocio of negocios) expect(seguro(negocio.nombre, true)).toBe(negocio);
  });
});
