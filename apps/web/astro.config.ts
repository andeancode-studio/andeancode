import svelte from "@astrojs/svelte";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

export default defineConfig({
  output: "static",
  trailingSlash: "always",
  // El CSS va dentro de cada página: con red lenta, la portada aparece sin esperar tres archivos más.
  build: { inlineStylesheets: "always" },
  integrations: [svelte()],
  vite: {
    plugins: [tailwindcss()],
    // Los mismos navegadores que pide Tailwind 4. Sin esto se pierde `-webkit-backdrop-filter`, que
    // necesita el iPhone antes de iOS 18.
    build: { cssTarget: ["safari16.4", "chrome111", "firefox128"] },
  },
});
