# AndeanCode: instrucciones para Claude Code

## Fuente de verdad

Lee docs/PLAN.md y docs/DECISIONES.md; según la tarea, docs/CONTRATO.md y docs/STACK.md. Si una tarea
contradice docs/, detente y pregunta. No inventes alcance.

## Comandos

pnpm dev:web · pnpm dev:panel · pnpm simulacion · pnpm format · pnpm lint · pnpm check · pnpm test ·
pnpm build · pnpm test:e2e · pnpm lhci

## Reglas

- Todo en español: textos, docs, commits y nombres del dominio.
- Cada carpeta tiene dueño (README.md). No cambies la del otro socio sin que lo pidan.
- apps/web nunca lee la base de datos: solo escribe por la API de captura (D-007).
- Panel por capas: rutas, servicios, repos de packages/db y reglas en packages/dominio (D-003).
- Colores y tamaños, solo con los tokens de @andeancode/tokens.
- El repositorio es público: nada de secretos ni datos de personas, tampoco en pruebas o capturas.
- Una dependencia nueva se anota en docs/STACK.md. Una decisión, en docs/DECISIONES.md.
- Accesibilidad: HTML nativo primero, todo funciona con teclado y respeta el movimiento reducido.
- Git según docs/FLUJO.md. No fusiones PR ni publiques sin que un socio lo pida.
