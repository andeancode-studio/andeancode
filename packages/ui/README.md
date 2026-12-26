# @andeancode/ui

Componentes de Svelte que usan la página y el panel. **Compartido:** los cambios necesitan la
aprobación del otro socio. Aquí solo entra lo que usan las dos aplicaciones.

Quien lo use debe agregar `@source` hacia `packages/ui/src` en su CSS, para que Tailwind genere las
clases.

## Boton

```svelte
<Boton href="/contacto/">Escribir</Boton>
<Boton papel="contorno" type="submit" disabled={enviando}>Guardar</Boton>
```

Con `href` es un enlace; sin él, un `<button>`. Papeles: `principal` (si no se dice otro), `dorado`,
`contorno` y `texto`. Cuándo usar cada uno: [docs/DISENO.md](../../docs/DISENO.md).

`magnetico` marca el botón para que se incline hacia el cursor o el dedo. La página lo activa una sola
vez, en el navegador:

```html
<script>
  import "@andeancode/ui/magnetico.ts";
</script>
```
