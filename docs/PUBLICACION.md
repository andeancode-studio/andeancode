# Publicación

Pasos para la unión (7 a 9 de enero) y la publicación (10 de enero), en orden. Lo que va en la
cuenta de Cloudflare lo hace un socio con su sesión; aquí no va ningún secreto, id privado ni
correo (D-006). Los valores reales se guardan en Cloudflare o en la configuración privada.

Antes de empezar hacen falta el dominio y el número de WhatsApp (límite: 6 de enero, D-012).

## 1. Base de datos (Juan Camilo)

1. Crear la base D1: `pnpm --filter @andeancode/captura exec wrangler d1 create andeancode`.
2. Poner el `database_id` que devuelve en dos lugares, el mismo en los dos (D-027):
   `workers/captura/wrangler.jsonc` y `apps/panel/cloudflare.config.ts`. El id no es secreto.
3. Aplicar las migraciones en la base remota:
   `pnpm --filter @andeancode/captura exec wrangler d1 migrations apply andeancode --remote`.
4. Revisar que la base quedó vacía y con sus tablas:
   `... wrangler d1 execute andeancode --remote --command "select count(*) from solicitudes"`.

## 2. Worker de captura (Juan Camilo)

1. Crear el widget de Turnstile para el dominio de la página. La clave del sitio es pública y va
   en la página; la secreta se carga en el Worker:
   `pnpm --filter @andeancode/captura exec wrangler secret put TURNSTILE_SECRETO`.
2. Agregar el dominio de la página a `ORIGENES` en `workers/captura/wrangler.jsonc`, con
   `https://` y sin barra al final. Quitar los de `localhost` no hace falta.
3. Publicar: `pnpm --filter @andeancode/captura exec wrangler deploy`.
4. Comprobar que responde: un `POST /v1/solicitud` con el cuerpo `{}` devuelve 400 con
   `"error": "validacion"`. Un 500 indica que falta la base o los límites.

## 3. Panel (Juan Camilo)

1. En Cloudflare Zero Trust, crear la aplicación de Access para `panel.<dominio>`, con una regla
   que solo deje entrar a los correos de los dos socios.
2. Cargar los tres secretos del panel (D-005, D-035):
   - `ACCESS_EQUIPO`: el nombre del equipo de Zero Trust (lo que va antes de
     `.cloudflareaccess.com`).
   - `ACCESS_AUD`: la etiqueta «Application Audience (AUD)» de la aplicación de Access.
   - `ACCESS_CORREOS`: los correos de los socios, separados por comas.
3. Construir el panel (`pnpm --filter @andeancode/panel build`), publicarlo con Wrangler y
   asociarle `panel.<dominio>`. El comando exacto de publicación se confirma en la unión.
4. Comprobar: sin sesión, Access pide entrar; con otra cuenta de Google, 403; con la de un socio,
   entra y la respuesta trae `X-Robots-Tag: noindex, nofollow`.

## 4. Página (Samuel, con W6 de Juan Camilo)

1. Variables de la construcción (todas públicas, empiezan por `PUBLIC_`):
   - `PUBLIC_CAPTURA_URL`: la dirección del Worker de captura.
   - `PUBLIC_WHATSAPP`: el número, con formato internacional y sin «+» (D-012).
   - `PUBLIC_SITIO`: `https://<dominio>`, sin barra al final (D-037). Con ella se quita el
     `noindex`, `robots.txt` deja entrar y el mapa del sitio lleva las páginas.
   - `PUBLIC_PRECIO_CONOZCAN`, `PUBLIC_PRECIO_CATALOGO`, `PUBLIC_PRECIO_RESERVAS`, `PUBLIC_PRECIO_TIENDA`,
     `PUBLIC_PRECIO_PANEL`, `PUBLIC_PRECIO_ESENCIAL_MES` y `PUBLIC_PRECIO_PRIORITARIO_MES`: los «desde», en pesos y solo con
     dígitos (D-039). Las cifras nunca van en el repositorio. La que falte o esté mal escrita sale sin precio.
   - La clave pública de Turnstile, cuando el formulario (W5) la pida.
2. Construir con esas variables y publicar `andeancode-web` con su dominio.
3. Comprobar: `https://<dominio>/robots.txt` trae `Allow` y `Sitemap`, y la página no tiene
   `noindex`.

## 5. Lista de la unión

Se marca en [PLAN.md](PLAN.md#unión-7-a-9-de-enero). Dos puntos ya tienen prueba automática
(`apps/panel/tests/unit/union.test.ts`), pero igual se repiten a mano con lo publicado:

1. Enviar el formulario desde la página publicada y verlo en la bandeja del panel.
2. Crear un enlace a una demo en una empresa, abrirlo y ver la visita en su ficha y en Hoy.

Si algo falla, el panel y la captura siguen en el aire sin perder datos: la página puede volver a
publicarse con `PUBLIC_SITIO` vacío (vuelve el `noindex`) mientras se corrige.
