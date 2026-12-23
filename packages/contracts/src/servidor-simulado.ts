// `pnpm simulacion`: la API de captura simulada en http://localhost:8788, el mismo puerto que usa
// `pnpm dev:captura`. La página apunta a PUBLIC_CAPTURA_URL y no nota la diferencia.
import { createServer } from "node:http";
import { text } from "node:stream/consumers";
import { crearSimulacion } from "./simulacion.ts";

const puerto = Number(process.env.PUERTO ?? 8788);
const simular = crearSimulacion();

createServer(async (entrada, salida) => {
  const metodo = entrada.method ?? "GET";
  const cuerpo = await text(entrada);
  const respuesta = await simular(
    new Request(`http://localhost:${puerto}${entrada.url ?? "/"}`, {
      method: metodo,
      headers: Object.entries(entrada.headers).flatMap(([nombre, valor]): [string, string][] =>
        typeof valor === "string" ? [[nombre, valor]] : [],
      ),
      ...(metodo === "GET" || metodo === "HEAD" ? {} : { body: cuerpo }),
    }),
  );
  console.log(`${metodo} ${entrada.url} -> ${respuesta.status}`);
  salida.writeHead(respuesta.status, Object.fromEntries(respuesta.headers));
  salida.end(await respuesta.text());
}).listen(puerto, "localhost", () => {
  console.log(`Simulación de captura en http://localhost:${puerto}`);
});
