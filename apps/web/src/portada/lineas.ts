// Curvas de nivel quietas para el fondo de las secciones: las de la montaña de la portada, en un solo trazo.
import { altura } from "./relieve";

interface Dibujo {
  cuantas: number;
  /** Qué pedazo de la cordillera se ve: los bordes de relieve.ts. */
  desde: number;
  hasta: number;
  /** Dónde va la primera y cuánto baja cada una. */
  alto: number;
  paso: number;
  ancho: number;
  /** Cuánto suben las cumbres. */
  sube: number;
  puntos?: number;
}

export const lineas = ({ cuantas, desde, hasta, alto, paso, ancho, sube, puntos = 44 }: Dibujo) =>
  Array.from({ length: cuantas }, (_, k) =>
    Array.from({ length: puntos + 1 }, (_, i) => {
      const y = alto + k * paso - altura(k + 5, desde + (i / puntos) * (hasta - desde)) * sube;
      return `${i ? "L" : "M"}${Math.round((i * ancho) / puntos)} ${Math.round(y)}`;
    }).join(""),
  ).join("");
