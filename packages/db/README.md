# @andeancode/db

Acceso a D1 con Drizzle. **Dueño: Juan Camilo.** Solo lo usan `apps/panel` y `workers/`; ESLint
impide importarlo desde `apps/web` (D-007).

Tiene las convenciones (`src/convenciones.ts`) y las 8 tablas del MVP (`src/esquema/`, D-023).
Se importan desde `@andeancode/db/esquema`.

## Migraciones

Después de cambiar una tabla:

```sh
pnpm --filter @andeancode/db migraciones --name que-cambia
```

drizzle-kit escribe el SQL en `migraciones/`. Nunca se edita una migración ya aplicada: se genera
otra. Una prueba falla si el esquema y las migraciones no coinciden. Wrangler las aplica a D1
desde P2.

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
