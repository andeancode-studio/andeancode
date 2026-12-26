import { createRawSnippet } from "svelte";
import { render } from "svelte/server";
import { expect, test } from "vitest";
import Boton from "@andeancode/ui/Boton.svelte";

const children = createRawSnippet(() => ({ render: () => "<b>Escribir</b>" }));
const dibujar = (props: object) => render(Boton, { props: { children, ...props } }).body;

test("con href es un enlace, y sin papel es el principal", () => {
  const html = dibujar({ href: "/contacto/" });
  expect(html).toMatch(/<a href="\/contacto\/"/);
  expect(html).toContain("bg-accion");
  expect(html).not.toContain("<button");
});

test("sin href es un <button> que no envía formularios por accidente", () => {
  expect(dibujar({})).toMatch(/<button type="button"/);
  expect(dibujar({ type: "submit" })).toMatch(/<button type="submit"/);
});

test("el <button> se puede deshabilitar y recibe los demás atributos", () => {
  const html = dibujar({ disabled: true, "aria-describedby": "ayuda" });
  expect(html).toMatch(/<button[^>]* disabled/);
  expect(html).toContain('aria-describedby="ayuda"');
});

test("el efecto magnético solo se marca si se pide", () => {
  expect(dibujar({ href: "/" })).not.toContain("data-magnetico");
  expect(dibujar({ href: "/", magnetico: true })).toContain("data-magnetico");
});
