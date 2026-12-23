import { drizzle } from "drizzle-orm/d1";
import * as esquema from "./esquema/index.ts";

/** El enlace D1 que Cloudflare entrega al Worker (`env.BASE`). */
export type EnlaceD1 = Parameters<typeof drizzle>[0];

export const conectar = (enlace: EnlaceD1) => drizzle(enlace, { schema: esquema });

export type Base = ReturnType<typeof conectar>;
