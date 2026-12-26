import { bindings, defineConfig } from "cf/config";

// SvelteKit 3 usa este archivo en lugar de wrangler.jsonc.
export default defineConfig({
  worker: {
    name: "andeancode-panel",
    compatibilityDate: "2026-12-15",
    env: {
      // La misma base que llena workers/captura, con su mismo id de relleno hasta la unión (D-027).
      BASE: bindings.d1({ name: "andeancode", id: "00000000-0000-0000-0000-000000000000" }),
      // Se cargan en Cloudflare al publicar: el repositorio es público (D-006).
      ACCESS_EQUIPO: bindings.secret(),
      ACCESS_AUD: bindings.secret(),
      // Correos de los socios que pueden entrar, separados por comas (D-033).
      ACCESS_CORREOS: bindings.secret(),
    },
  },
});
