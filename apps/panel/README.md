# Panel privado

El CRM y, más adelante, la operación con los clientes. SvelteKit sobre Cloudflare Workers.
**Dueño: Juan Camilo**; los módulos de P6 y P7 serán de Samuel.

Para verlo en su computador copie `.env.example` como `.env` y corra `pnpm dev:panel` desde la raíz.

## Capas (D-003)

Cada capa solo llama a la siguiente:

1. `src/routes/*.svelte`: pantallas, sin lógica de negocio.
2. `src/routes/+page.server.ts`: recibe la petición y llama a un servicio.
3. `src/lib/server/servicios/`: casos de uso. Usan las reglas de `packages/dominio`.
4. `packages/db`: repositorios, el único lugar con consultas a D1 (desde P1).

## Acceso (D-005)

Cloudflare Access deja entrar solo a los dos socios. Además, `src/hooks.server.ts` valida el token
de cada petición: firma, emisor, aplicación y vigencia. Sin `ACCESS_EQUIPO` y `ACCESS_AUD`, nadie
entra. `ACCESS_MODO_DESARROLLO=true` solo funciona con el servidor de desarrollo.
