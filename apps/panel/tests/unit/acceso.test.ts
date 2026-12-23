import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";
import { beforeAll, describe, expect, it } from "vitest";
import { crearVerificador } from "../../src/lib/server/acceso.ts";

const EMISOR = "https://equipo-prueba.cloudflareaccess.com";
const AUD = "aud-de-prueba";
const ahora = () => Math.floor(Date.now() / 1000);

type Llaves = Awaited<ReturnType<typeof generateKeyPair>>;
let propias: Llaves;
let ajenas: Llaves;
let verificar: ReturnType<typeof crearVerificador>;

const base = () => ({
  iss: EMISOR,
  aud: [AUD],
  email: "socio@ejemplo.com",
  nbf: ahora() - 10,
  exp: ahora() + 600,
});

const firmar = (datos: Record<string, unknown>, llaves = propias) =>
  new SignJWT(datos).setProtectedHeader({ alg: "RS256", kid: "1" }).sign(llaves.privateKey);

beforeAll(async () => {
  [propias, ajenas] = await Promise.all([generateKeyPair("RS256"), generateKeyPair("RS256")]);
  const publica = { ...(await exportJWK(propias.publicKey)), kid: "1", alg: "RS256" };
  verificar = crearVerificador(
    { equipo: "equipo-prueba", audiencia: AUD },
    createLocalJWKSet({ keys: [publica] }),
  );
});

describe("acceso al panel", () => {
  it("acepta un token válido y devuelve el correo", async () => {
    expect(await verificar(await firmar(base()))).toEqual({ correo: "socio@ejemplo.com" });
  });

  it.each([
    ["otro emisor", { iss: "https://otro.cloudflareaccess.com" }],
    ["otra aplicación", { aud: ["otra"] }],
    ["vencido", { exp: ahora() - 60 }],
    ["todavía no vigente", { nbf: ahora() + 600 }],
    ["sin vencimiento", { exp: undefined }],
    ["sin correo", { email: undefined }],
  ])("rechaza un token: %s", async (_caso, cambio) => {
    expect(await verificar(await firmar({ ...base(), ...cambio }))).toBeNull();
  });

  it("rechaza firmas ajenas, textos sueltos y peticiones sin token", async () => {
    expect(await verificar(await firmar(base(), ajenas))).toBeNull();
    expect(await verificar("no-es-un-token")).toBeNull();
    expect(await verificar(null)).toBeNull();
  });

  it("no arranca sin configuración", () => {
    expect(() => crearVerificador({ equipo: "", audiencia: AUD })).toThrow();
    expect(() => crearVerificador({ equipo: "equipo-prueba", audiencia: "" })).toThrow();
  });
});
