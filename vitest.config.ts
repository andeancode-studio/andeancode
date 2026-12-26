import { compile } from "svelte/compiler";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [
    {
      // Dibuja los componentes de Svelte como en el servidor, para probar su HTML en Node.
      name: "svelte-en-node",
      transform: (codigo, archivo) =>
        archivo.endsWith(".svelte")
          ? compile(codigo, { filename: archivo, generate: "server" }).js
          : undefined,
    },
  ],
  test: {
    environment: "node",
    include: ["{apps,packages,workers}/*/tests/unit/**/*.test.ts"],
  },
});
