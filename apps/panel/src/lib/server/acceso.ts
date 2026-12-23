import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

/** Cabecera que Cloudflare Access agrega a cada petición que deja pasar. */
export const CABECERA_ACCESS = "Cf-Access-Jwt-Assertion";

export interface Identidad {
  correo: string;
}

export interface ConfiguracionAcceso {
  equipo: string;
  audiencia: string;
}

/**
 * Segunda cerradura del panel (D-005): aunque alguien llegue al Worker sin pasar por Access, sin
 * un token firmado por nuestro equipo y para esta aplicación no entra. Devuelve null si el token
 * no sirve.
 */
export function crearVerificador(
  { equipo, audiencia }: ConfiguracionAcceso,
  llaves?: JWTVerifyGetKey,
) {
  if (!/^[a-z0-9-]+$/.test(equipo) || !audiencia) {
    throw new Error("Faltan ACCESS_EQUIPO o ACCESS_AUD: el panel no puede validar el acceso.");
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
      return typeof correo === "string" && correo ? { correo } : null;
    } catch {
      return null;
    }
  };
}
