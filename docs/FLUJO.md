# Flujo de trabajo

**Un bloque = una rama = un PR.**

1. Cree la rama desde `main` actualizada: `web/w2-portada`, `panel/p1-esquema` o `base/...` para lo
   compartido.
2. Haga commits pequeños, en español y con prefijo: `feat(web): agregar la portada`. Prefijos:
   `feat`, `fix`, `docs`, `test`, `refactor`, `ci` y `chore`.
3. Antes de subir: `pnpm format && pnpm lint && pnpm check && pnpm test && pnpm build`. Si tocó la
   página, también `pnpm test:e2e` y `pnpm lhci`.
4. Abra el PR y complete la plantilla, que trae la definición de terminado.
5. Pida la revisión del otro socio: Samuel revisa los PR de Juan Camilo y Juan Camilo los de
   Samuel (D-025). Se fusiona con el CI en verde y su aprobación.

## Reglas

- Nada de secretos ni datos de personas en el repositorio. En pruebas, use datos inventados.
- Las versiones van fijas. Una dependencia nueva se anota en [STACK.md](STACK.md).
- Las decisiones van en [DECISIONES.md](DECISIONES.md), en el mismo PR que las aplica.
- Si necesita cambiar algo en la carpeta del otro, pídaselo o acuérdelo antes.
- Un cambio en el contrato actualiza a la vez los esquemas, sus pruebas y
  [CONTRATO.md](CONTRATO.md).
