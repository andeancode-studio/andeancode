import { defineEnvVars } from "@sveltejs/kit/env";

const opcional = (valor: string | undefined) => valor ?? "";

// Sin valores, el panel no deja entrar a nadie (src/lib/server/acceso.ts).
export const variables = defineEnvVars({
  ACCESS_EQUIPO: {
    description: "Equipo de Zero Trust: <equipo>.cloudflareaccess.com",
    schema: opcional,
  },
  ACCESS_AUD: {
    description: "Etiqueta AUD de la aplicación en Cloudflare Access",
    schema: opcional,
  },
  ACCESS_CORREOS: {
    description: "Correos que pueden entrar al panel, separados por comas (D-033)",
    schema: opcional,
  },
  ACCESS_MODO_DESARROLLO: {
    description: "true para entrar sin Access; solo funciona con el servidor de desarrollo",
    schema: opcional,
  },
});
