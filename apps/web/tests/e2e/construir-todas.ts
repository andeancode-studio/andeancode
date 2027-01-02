import { execSync } from "node:child_process";

const TIPOS = ["CONOZCAN", "CATALOGO", "RESERVAS", "TIENDA"];
const VARIABLES = [...TIPOS, "PANEL", "ESENCIAL_MES", "PRIORITARIO_MES"];
/** Cifras inventadas: 1.111.000, 2.222.000… Las de verdad solo están en la configuración privada (D-039). */
const inventados = VARIABLES.map((_, i) => String((i + 1) * 1_111_000));

const construcciones = {
  // Todas las secciones, un número falso y todos los precios: así se prueba el menú completo.
  todas: { PUBLIC_SECCIONES: "todas", PUBLIC_WHATSAPP: "000", precios: inventados },
  "sin-precios": { PUBLIC_SECCIONES: "", PUBLIC_WHATSAPP: "", precios: [] },
  // Faltan unos y otros están mal escritos.
  incompleta: {
    PUBLIC_SECCIONES: "",
    PUBLIC_WHATSAPP: "",
    precios: ["", "2222000", "3.333.000", "gratis", "", "6666000", "-1"],
  },
};

/** Construye aparte las variantes de la página que las pruebas necesitan. */
export default function construirTodas() {
  for (const [nombre, { precios, ...variables }] of Object.entries(construcciones)) {
    const cifras = VARIABLES.map((que, i) => [`PUBLIC_PRECIO_${que}`, precios[i] ?? ""]);
    execSync(`pnpm exec astro build --outDir ./.astro/${nombre}`, {
      env: { ...process.env, ...variables, ...Object.fromEntries(cifras) },
    });
  }
}
