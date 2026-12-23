# Worker de captura

Recibe el formulario y los eventos de la página y de las demos. **Dueño: Juan Camilo.** Solo
escribe: no tiene ninguna ruta de lectura (D-007). El contrato está en
[docs/CONTRATO.md](../../docs/CONTRATO.md).

- `pnpm dev:captura` (desde la raíz): corre en `http://localhost:8788` en modo simulado.
- **No se publica todavía.** Fuera del modo simulado responde 500 a las solicitudes, hasta que P2
  agregue D1, Turnstile y el límite de envíos.
