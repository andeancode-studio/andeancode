const URL_VERIFICAR = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Pregunta a Cloudflare si el token del formulario es de una persona. Cualquier falla (red, tiempo
 * o respuesta rara) cuenta como no verificado: el formulario muestra el error 403 y se reintenta.
 */
export async function verificarTurnstile(
  secreto: string,
  token: string,
  ip: string,
): Promise<boolean> {
  const cuerpo = new FormData();
  cuerpo.append("secret", secreto);
  cuerpo.append("response", token);
  if (ip !== "local") cuerpo.append("remoteip", ip);
  try {
    const respuesta = await fetch(URL_VERIFICAR, {
      method: "POST",
      body: cuerpo,
      signal: AbortSignal.timeout(5000),
    });
    if (!respuesta.ok) return false;
    const resultado: { success?: unknown } = await respuesta.json();
    return resultado.success === true;
  } catch {
    return false;
  }
}
