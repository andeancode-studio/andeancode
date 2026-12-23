import { env } from "cloudflare:workers";
import { conectar, type Base } from "@andeancode/db";

let base: Base | undefined;

/** La base D1 del panel. Solo este archivo toca `cloudflare:workers`, para que lo demás se pruebe en Node. */
export const obtenerBase = () => (base ??= conectar(env.BASE));
