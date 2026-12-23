import type { Socio } from "@andeancode/db";

declare global {
  namespace App {
    interface Locals {
      /** Siempre existe: hooks.server.ts rechaza la petición antes si no hay un socio activo. */
      socio: Socio;
    }
  }
}

export {};
