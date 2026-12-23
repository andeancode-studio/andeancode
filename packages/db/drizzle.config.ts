import { defineConfig } from "drizzle-kit";

// `pnpm --filter @andeancode/db migraciones` escribe el SQL en migraciones/. Wrangler lo aplica a
// D1 con `wrangler d1 migrations apply` (P2 y P3). Nunca se edita una migración ya aplicada.
export default defineConfig({
  dialect: "sqlite",
  schema: "./src/esquema/index.ts",
  out: "./migraciones",
});
