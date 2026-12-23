# Worker de captura

Recibe el formulario y los eventos de la página y de las demos. **Dueño: Juan Camilo.** Solo
escribe: no tiene ninguna ruta de lectura (D-007). El contrato está en
[docs/CONTRATO.md](../../docs/CONTRATO.md) y las decisiones de este Worker en D-021 y D-024.

- `pnpm dev:captura` (desde la raíz): corre en `http://localhost:8788` en modo simulado.
- En modo `real` guarda en D1, verifica Turnstile y limita los envíos. Si falta cualquiera de las
  tres cosas, responde 500 a las solicitudes y nunca confirma un mensaje que no guardó.

## Antes de publicarlo (unión, 7 a 9 de enero)

Lo hace Juan Camilo con su cuenta de Cloudflare:

1. Crear la base: `pnpm --filter @andeancode/captura exec wrangler d1 create andeancode` y poner su
   `database_id` en `wrangler.jsonc`.
2. Aplicar las migraciones: `pnpm --filter @andeancode/captura exec wrangler d1 migrations apply
andeancode --remote`.
3. Crear el widget de Turnstile para el dominio y cargar su secreto:
   `pnpm --filter @andeancode/captura exec wrangler secret put TURNSTILE_SECRETO`.
4. Agregar el dominio a `ORIGENES`.
