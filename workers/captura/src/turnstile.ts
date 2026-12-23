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
    if (!respuesta.ok) {
      console.error(`turnstile: Cloudflare respondió ${respuesta.status}`);
      return false;
    }
    const resultado: { success?: unknown; "error-codes"?: unknown } = await respuesta.json();
    if (resultado.success === true) return true;
    // Solo los códigos de Cloudflare, nunca datos de la persona. Un `invalid-input-secret` aquí
    // quiere decir que TURNSTILE_SECRETO está mal y todos los envíos están recibiendo 403.
    const codigos = Array.isArray(resultado["error-codes"])
      ? resultado["error-codes"].filter(
          (codigo) => typeof codigo === "string" && /^[a-z-]{1,40}$/.test(codigo),
        )
      : [];
    console.error(`turnstile: rechazado (${codigos.join(", ") || "sin código"})`);
    return false;
  } catch {
    console.error("turnstile: no se pudo consultar a Cloudflare");
    return false;
  }
}
