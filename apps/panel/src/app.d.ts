import type { Socio } from "#lib/server/acceso.ts";

declare global {
  namespace App {
    interface Locals {
      /** Siempre existe: hooks.server.ts rechaza la petición antes si no hay sesión válida. */
      socio: Socio;
    }
  }
}

export {};
