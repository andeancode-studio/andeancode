import { bindings, defineConfig } from "cf/config";

// SvelteKit 3 usa este archivo en lugar de wrangler.jsonc. La base D1 se agrega en P3.
export default defineConfig({
  worker: {
    name: "andeancode-panel",
    compatibilityDate: "2026-12-15",
    env: {
      // Se cargan en Cloudflare al publicar: el repositorio es público (D-006).
      ACCESS_EQUIPO: bindings.secret(),
      ACCESS_AUD: bindings.secret(),
    },
  },
});
