# @andeancode/db

Acceso a D1 con Drizzle. **Dueño: Juan Camilo.** Solo lo usan `apps/panel` y `workers/`; ESLint
impide importarlo desde `apps/web` (D-007).

Hoy solo tiene las convenciones (`src/convenciones.ts`). El esquema del MVP llega en el bloque P1.

- **Ids:** ULID en texto (`columnaId`).
- **Dinero:** pesos colombianos en enteros, sin centavos (`columnaPesos`).
- **Fechas:** UTC en milisegundos (`columnaFecha`); se muestran en hora de Bogotá (`formatearFecha`).
- **Nombres:** tablas y columnas en español y `snake_case`.
- **Cambios con auditoría:** el cambio y su registro en `auditoria` van en el mismo `batch` de D1.

| Carpeta          | Contenido                                     | Bloque  |
| ---------------- | --------------------------------------------- | ------- |
| `src/esquema/`   | Las 8 tablas del MVP                          | P1      |
| `src/repos/`     | Consultas; los servicios del panel las llaman | P1 a P5 |
| `src/operacion/` | Reservada para Samuel                         | P6 y P7 |
