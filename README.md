# AndeanCode

Repositorio de AndeanCode, agencia de desarrollo web del Oriente antioqueño. Contiene dos
aplicaciones que se publican por separado en Cloudflare:

- **La página pública** (`apps/web`): la vitrina, con las demos y el formulario de contacto.
- **El panel privado** (`apps/panel`): el CRM y la operación, solo para los dos socios.

La regla de oro: **la página pública solo escribe datos y nunca los lee**. Solo el panel lee.

## Empezar

Necesita Node 24.16 o superior (el CI usa la 26) y pnpm 12.

```sh
pnpm install
cp apps/web/.env.example apps/web/.env
cp apps/panel/.env.example apps/panel/.env
```

| Comando                                                     | Qué hace                                                  |
| ----------------------------------------------------------- | --------------------------------------------------------- |
| `pnpm dev:web`                                              | La página en `http://localhost:4321`                      |
| `pnpm dev:panel`                                            | El panel en `http://localhost:5173`                       |
| `pnpm simulacion`                                           | La API de captura simulada en `http://localhost:8788`     |
| `pnpm dev:captura`                                          | El Worker de captura en el mismo puerto, en modo simulado |
| `pnpm format:check`, `pnpm lint`, `pnpm check`, `pnpm test` | Formato, reglas, tipos y pruebas                          |
| `pnpm build`                                                | Construye todo                                            |
| `pnpm test:e2e`, `pnpm lhci`                                | Playwright con axe y Lighthouse; antes corra `pnpm build` |

La primera vez, instale el navegador de pruebas con
`pnpm --filter @andeancode/web exec playwright install chromium`.

## Carpetas

| Carpeta              | Contenido                                 | Dueño                                 |
| -------------------- | ----------------------------------------- | ------------------------------------- |
| `apps/web`           | Página: Astro, islas de Svelte y Tailwind | Samuel                                |
| `apps/panel`         | Panel: SvelteKit por capas                | Juan Camilo (P6 y P7, Samuel)         |
| `workers/captura`    | Recibe el formulario y los eventos        | Juan Camilo                           |
| `workers/vigia`      | Monitoreo, después del MVP                | Juan Camilo                           |
| `packages/db`        | Acceso a D1 con Drizzle                   | Juan Camilo (`src/operacion`, Samuel) |
| `packages/dominio`   | Reglas del negocio, sin framework         | Juan Camilo                           |
| `packages/contracts` | Contrato de la API y su simulación        | Compartida                            |
| `packages/tokens`    | Colores, letra, movimiento y espaciado    | Compartida                            |
| `packages/ui`        | Componentes comunes                       | Compartida                            |
| `packages/config`    | TypeScript, ESLint y Prettier             | Compartida                            |

## Documentación

`docs/` es la fuente de verdad:

- [PLAN.md](docs/PLAN.md): fases, bloques y fechas.
- [DECISIONES.md](docs/DECISIONES.md): qué se decidió y por qué.
- [CONTRATO.md](docs/CONTRATO.md): la API de captura.
- [DISENO.md](docs/DISENO.md): colores, letra, botones y movimiento.
- [TEXTOS.md](docs/TEXTOS.md): textos aprobados de la página.
- [FLUJO.md](docs/FLUJO.md): ramas, commits y PR.
- [STACK.md](docs/STACK.md): versiones fijadas.
- [PUBLICACION.md](docs/PUBLICACION.md): pasos para publicar en la unión.

El repositorio es público: **nunca** suba secretos ni datos de clientes o prospectos.
