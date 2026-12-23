# @andeancode/contracts

El contrato entre la página y la API de captura: esquemas Zod, tipos y simulación. **Compartido:**
los cambios necesitan la aprobación del otro socio. La referencia completa está en
[docs/CONTRATO.md](../../docs/CONTRATO.md).

- `@andeancode/contracts`: esquemas, tipos y rutas.
- `@andeancode/contracts/simulacion`: `crearSimulacion()` recibe una `Request` y devuelve una
  `Response`, útil en pruebas.
- `@andeancode/contracts/manejador`: el comportamiento HTTP que comparten la simulación y el Worker.
- `pnpm simulacion` (desde la raíz): la simulación en `http://localhost:8788`.
