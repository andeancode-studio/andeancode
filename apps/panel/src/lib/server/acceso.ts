import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

/** Cabecera que Cloudflare Access agrega a cada petición que deja pasar. */
export const CABECERA_ACCESS = "Cf-Access-Jwt-Assertion";

export interface Identidad {
  correo: string;
}

export interface ConfiguracionAcceso {
  equipo: string;
  audiencia: string;
  /** Correos que pueden entrar, separados por comas. Vive en un secreto, no en el repositorio. */
  correos: string;
}

/** "Ana@x.com, beto@y.com" → conjunto en minúsculas, sin vacíos. */
export function leerCorreos(texto: string): Set<string> {
  return new Set(
    texto
      .split(",")
      .map((correo) => correo.trim().toLowerCase())
      .filter((correo) => correo.includes("@")),
  );
}

/**
 * Segunda cerradura del panel (D-005): aunque alguien llegue al Worker sin pasar por Access, sin
 * un token firmado por nuestro equipo y para esta aplicación no entra. Devuelve null si el token
 * no sirve o si su correo no está en la lista de permitidos (D-033): así, si la política de Access
 * queda mal configurada, un extraño tampoco entra.
 */
export function crearVerificador(
  { equipo, audiencia, correos }: ConfiguracionAcceso,
  llaves?: JWTVerifyGetKey,
) {
  if (!/^[a-z0-9-]+$/.test(equipo) || !audiencia) {
    throw new Error("Faltan ACCESS_EQUIPO o ACCESS_AUD: el panel no puede validar el acceso.");
  }
  const permitidos = leerCorreos(correos);
  if (permitidos.size === 0) {
    throw new Error("Falta ACCESS_CORREOS: el panel no sabe quién puede entrar.");
  }
  const emisor = `https://${equipo}.cloudflareaccess.com`;
  const obtenerLlave = llaves ?? createRemoteJWKSet(new URL(`${emisor}/cdn-cgi/access/certs`));

  return async (token: string | null): Promise<Identidad | null> => {
    if (!token) return null;
    try {
      const { payload } = await jwtVerify(token, obtenerLlave, {
        issuer: emisor,
        audience: audiencia,
        algorithms: ["RS256"],
        // jose valida exp y nbf cuando existen; así además son obligatorios.
        requiredClaims: ["exp", "nbf"],
      });
      const correo = payload["email"];
      if (typeof correo !== "string") return null;
      return permitidos.has(correo.trim().toLowerCase()) ? { correo } : null;
    } catch {
      return null;
    }
  };
}
