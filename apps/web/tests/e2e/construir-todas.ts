import { execSync } from "node:child_process";

/** Construye aparte la página con todas las secciones y un número falso, para probar el menú completo. */
export default function construirTodas() {
  execSync("pnpm exec astro build --outDir ./.astro/todas", {
    env: { ...process.env, PUBLIC_SECCIONES: "todas", PUBLIC_WHATSAPP: "000" },
  });
}
