# Contrato de la API de captura

Une la página y las demos con el Worker `workers/captura`. El código de referencia está en
`packages/contracts`; si este documento y los esquemas no coinciden, es un error que hay que
corregir. La API solo recibe datos: no tiene rutas de lectura (D-007).

## POST /v1/solicitud

El formulario de contacto. Cuerpo en JSON, máximo 16 KB.

| Campo | Obligatorio | Regla |
| --- | --- | --- |
| `nombre` | Sí | 2 a 100 caracteres |
| `negocio` | Sí | 2 a 120 caracteres |
| `correo` | Uno de los dos | Correo válido; se guarda en minúsculas |
| `whatsapp` | Uno de los dos | Celular colombiano (10 dígitos que empiezan por 3), o número extranjero con `+`; se guarda como `+573001234567` |
| `municipio` | Sí | 2 a 80 caracteres |
| `servicio` | Sí | `pagina_web`, `aplicacion`, `mantenimiento` u `otro` |
| `mensaje` | Sí | 10 a 2.000 caracteres |
| `pagina_origen` | Sí | Ruta interna como `/contacto/`, sin dominio ni parámetros |
| `ref` | No | Código del enlace `?r=`: 3 a 40 letras, números o guiones. Si llega dañado, se ignora |
| `autoriza_datos` | Sí | Debe ser `true` (Ley 1581) |
| `turnstile` | Sí | Token de Cloudflare Turnstile |

Un campo opcional vacío (`""`) cuenta como ausente.

| Estado | Cuándo | Cuerpo |
| --- | --- | --- |
| 201 | Guardada | `{ "id": "01K..." }` |
| 400 | Datos inválidos | `error: "validacion"`, con los mensajes de cada campo en `campos` |
| 403 | Turnstile no aprueba | `error: "turnstile"` |
| 429 | Demasiados envíos | `error: "limite"` |
| 500 | No se pudo guardar | `error: "interno"` |

```json
{
  "error": "validacion",
  "mensaje": "Revise los campos marcados.",
  "campos": { "nombre": ["Escriba su nombre."] }
}
```

Todos los errores traen un `mensaje` en español que se puede mostrar tal cual. Si faltan el correo y
el WhatsApp, el error llega en `correo`.

## POST /v1/evento

Visitas a las demos y clics en WhatsApp. Se envía con `navigator.sendBeacon`.

| Campo | Obligatorio | Regla |
| --- | --- | --- |
| `tipo` | Sí | `visita_demo` o `clic_whatsapp` |
| `demo` | En `visita_demo` | `musgo`, `nacar` o `formon` |
| `ref` | No | Código del enlace `?r=`. Si llega dañado, se ignora |
| `ruta` | Sí | Ruta interna, sin parámetros |

**Siempre responde 204.** Un evento inválido se descarta sin avisar, porque `sendBeacon` no lee la
respuesta.

```js
navigator.sendBeacon(`${API}/v1/evento`, JSON.stringify({ tipo: "clic_whatsapp", ruta: "/" }));
```

Envíe el texto directamente, como en el ejemplo, y no un `Blob` de tipo `application/json`: así el
navegador no hace una consulta CORS previa.

### Señal de visita en las demos (P5)

El panel crea, en la ficha de cada empresa, un enlace como `https://demo-nacar…/?r=cafe-x7k2`. La
demo envía una sola visita por sesión, con el código, después de cargar:

```js
const ref = new URLSearchParams(location.search).get("r");
if (ref && !sessionStorage.getItem("visita")) {
  sessionStorage.setItem("visita", "1");
  addEventListener("load", () =>
    navigator.sendBeacon(
      `${API}/v1/evento`,
      JSON.stringify({ tipo: "visita_demo", demo: "nacar", ref, ruta: location.pathname }),
    ),
  );
}
```

El código puede llegar en mayúsculas: el contrato lo pasa a minúsculas. Si llega dañado, la visita
se guarda sin código (D-030). Las visitas llegan a la ficha y a Hoy; las de un enlace desactivado
dejan de contar desde ese momento.

## Orígenes

El navegador solo puede leer las respuestas desde los orígenes de la variable `ORIGENES` del Worker.
El dominio se agrega en la unión, cuando esté definido. Las demos no hacen falta: `sendBeacon`
envía sin leer la respuesta.

## Límite de envíos

Por dirección IP: 5 solicitudes y 60 eventos por minuto. Es aproximado, porque cada ubicación de
Cloudflare cuenta por su lado (D-024).

## Simulación

`pnpm simulacion` levanta la API en `http://localhost:8788`, la dirección de `PUBLIC_CAPTURA_URL`.
Valida igual que la real y no guarda nada. Para probar cada error, escriba en `mensaje`:

| Texto | Respuesta |
| --- | --- |
| `simular error 403` | 403 |
| `simular error 429` | 429 |
| `simular error 500` | 500 |

En pruebas sin servidor, use `crearSimulacion()` de `@andeancode/contracts/simulacion`: recibe una
`Request` y devuelve una `Response`.
