import type { APIRoute } from "astro";
import { direccion, indexable } from "../datos/sitio";

// Sin dominio nadie indexa nada (D-037); con dominio, todo menos la 404, y el mapa del sitio.
export const GET: APIRoute = () =>
  new Response(
    indexable
      ? `User-agent: *\nAllow: /\n\nSitemap: ${direccion("/sitemap.xml")}\n`
      : "User-agent: *\nDisallow: /\n",
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
