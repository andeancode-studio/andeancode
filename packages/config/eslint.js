import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import astro from "eslint-plugin-astro";
import svelte from "eslint-plugin-svelte";
import globals from "globals";
import tseslint from "typescript-eslint";

const porRutaRelativa = {
  regex: String.raw`^(\.\./)+(packages|apps|workers)/`,
  message: "Importe los paquetes por su nombre (@andeancode/...), nunca por ruta relativa (D-001).",
};
const internosDePaquete = {
  regex: String.raw`^@andeancode/[^/]+/src(/|$)`,
  message: "Use las entradas públicas del paquete, no su carpeta src/ (D-001).",
};
const baseDeDatos = {
  regex: String.raw`^(@andeancode/db|drizzle-orm)(/|$)`,
  message: "La página pública solo escribe por la API de captura y nunca lee la base (D-007).",
};
const framework = {
  regex: String.raw`^(astro|svelte|@sveltejs/kit|drizzle-orm|@andeancode/(db|ui))(/|$)`,
  message: "packages/dominio es lógica pura: sin framework ni base de datos (D-003).",
};
const aplicaciones = {
  regex: String.raw`^@andeancode/(web|panel|captura)(/|$)`,
  message: "Un paquete compartido no importa aplicaciones (D-001).",
};

/** En ESLint la última regla reemplaza a las anteriores: cada grupo repite los patrones base. */
const restringir = (files, ...extra) => ({
  files,
  rules: {
    "no-restricted-imports": [
      "error",
      { patterns: [porRutaRelativa, internosDePaquete, ...extra] },
    ],
  },
});

export default defineConfig(
  {
    ignores: [
      "**/dist/",
      "**/.astro/",
      "**/.svelte-kit/",
      "**/.wrangler/",
      "**/.cloudflare/",
      "**/worker-configuration.d.ts",
      "**/coverage/",
      "**/.lighthouseci/",
      "**/playwright-report/",
      "**/test-results/",
      "**/.playwright-mcp/",
    ],
  },
  js.configs.recommended,
  tseslint.configs.recommended,
  astro.configs.recommended,
  svelte.configs.recommended,
  {
    files: ["**/*.svelte", "**/*.svelte.ts"],
    languageOptions: {
      parserOptions: { parser: tseslint.parser, extraFileExtensions: [".svelte"] },
    },
  },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
  {
    // TypeScript ya revisa los nombres sin definir.
    files: ["**/*.{ts,svelte,astro}"],
    rules: { "no-undef": "off" },
  },
  {
    files: ["**/*.cjs"],
    rules: { "@typescript-eslint/no-require-imports": "off" },
  },
  restringir(["apps/panel/**/*.{js,ts,svelte}", "workers/**/*.ts"]),
  restringir(["apps/web/**/*.{js,ts,astro,svelte}"], baseDeDatos),
  restringir(["packages/**/*.{js,ts,astro,svelte}"], aplicaciones),
  restringir(["packages/dominio/**/*.ts"], aplicaciones, framework),
);
