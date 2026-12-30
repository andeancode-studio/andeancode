import type { APIRoute } from "astro";
import { direccion, paginas } from "../datos/sitio";

// Sin dominio el mapa sale vacío: no hay direcciones completas que publicar (D-037).
export const GET: APIRoute = () => {
  const urls = paginas
    .map(direccion)
    .filter((url) => url !== undefined)
    .map((url) => `  <url><loc>${url}</loc></url>`)
    .join("\n");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
