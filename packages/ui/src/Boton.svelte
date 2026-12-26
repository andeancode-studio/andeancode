<script lang="ts">
  import type { Snippet } from "svelte";

  // Lista corta a propósito: con todos los atributos de HTML, el editor de Astro no puede con el tipo.
  interface Comunes {
    /** `principal` sobre fondo claro, `dorado` sobre noche, `contorno` en el encabezado, `texto`. */
    papel?: "principal" | "dorado" | "contorno" | "texto";
    /** Se inclina hacia el cursor o el dedo. Necesita `@andeancode/ui/magnetico.ts` en la página. */
    magnetico?: boolean;
    onclick?: (evento: MouseEvent) => void;
    "aria-describedby"?: string;
    children: Snippet;
  }
  // Con `href` es un enlace; sin él, un <button>, el único que se puede deshabilitar.
  interface Enlace extends Comunes {
    href: string;
  }
  interface Accion extends Comunes {
    href?: never;
    type?: "button" | "submit";
    disabled?: boolean;
    "aria-expanded"?: boolean;
    "aria-controls"?: string;
  }
  type Props = Enlace | Accion;

  let { papel = "principal", magnetico = false, children, ...resto }: Props = $props();

  const CUERPO = {
    principal:
      "border border-transparent bg-accion px-5 text-accion-letra group-hover:bg-accion-fuerte group-active:bg-accion-fuerte",
    dorado:
      "border border-transparent bg-oro px-5 text-oro-letra group-hover:bg-oro-fuerte group-active:bg-oro-fuerte",
    contorno: "border border-current px-5 group-hover:bg-current/10 group-active:bg-current/15",
    texto: "",
  };
  const DESHABILITADO =
    "group-disabled:border-dashed group-disabled:border-current group-disabled:bg-transparent group-disabled:text-tinta-suave";

  const clase =
    "group inline-flex rounded-boton font-semibold focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-foco disabled:cursor-not-allowed [-webkit-tap-highlight-color:transparent]";
  const iman = $derived(magnetico ? "" : undefined);
</script>

{#snippet contenido()}
  <!-- El enlace no se mueve: se mueve lo de adentro. Así el borde no se le escapa al cursor. -->
  <span
    class={[
      "cuerpo inline-flex min-h-11 min-w-11 items-center justify-center rounded-boton py-2 text-center",
      CUERPO[papel],
      DESHABILITADO,
    ]}
  >
    <span class={["letra", papel === "texto" && "subrayado"]}>{@render children()}</span>
  </span>
{/snippet}

{#if resto.href !== undefined}
  <!-- eslint-disable svelte/no-navigation-without-resolve -- este botón también se usa en Astro -->
  <a {...resto} class={clase} data-magnetico={iman}>{@render contenido()}</a>
{:else}
  <button type="button" {...resto} class={clase} data-magnetico={iman}>
    {@render contenido()}
  </button>
{/if}

<style>
  .cuerpo {
    transition:
      background-color var(--duracion-rapida),
      color var(--duracion-rapida),
      scale var(--duracion-rapida) var(--ease-suave),
      transform var(--duracion-regreso) var(--ease-rebote);
  }

  .subrayado {
    background: linear-gradient(currentColor, currentColor) 0 100% / 100% 2px no-repeat;
    padding-bottom: 0.2em;
  }

  @media (prefers-reduced-motion: no-preference) {
    :global(.group:active:not(:disabled)) .cuerpo,
    :global([data-iman="toque"]) .cuerpo {
      scale: 0.97;
    }

    :global(.group:active:not(:disabled)) .subrayado,
    :global(.group:focus-visible) .subrayado {
      animation: redibujar var(--duracion-media) var(--ease-viaje);
    }

    /* magnetico.ts pone --iman-x y --iman-y, de -1 a 1, y data-iman mientras hay cursor o dedo. */
    :global([data-magnetico]) {
      touch-action: pan-y pinch-zoom;
      user-select: none;
    }

    :global([data-magnetico]) .cuerpo {
      --fuerza: 1;
      transform: perspective(25rem)
        translate(
          calc(var(--iman-x, 0) * var(--fuerza) * 5px),
          calc(var(--iman-y, 0) * var(--fuerza) * 5px)
        )
        rotateX(calc(var(--iman-y, 0) * var(--fuerza) * -5deg))
        rotateY(calc(var(--iman-x, 0) * var(--fuerza) * 5deg));
    }

    :global([data-magnetico]) .letra {
      transform: translate(
        calc(var(--iman-x, 0) * var(--fuerza) * 3px),
        calc(var(--iman-y, 0) * var(--fuerza) * 2px)
      );
      transition: transform var(--duracion-regreso) var(--ease-rebote);
    }

    :global([data-iman]) .cuerpo,
    :global([data-iman]) .letra {
      transition-duration: var(--duracion-rapida);
      transition-timing-function: var(--ease-suave);
    }

    :global([data-iman="toque"]) .cuerpo {
      --fuerza: 1.5;
    }
  }

  @media (prefers-reduced-motion: no-preference) and (hover: hover) {
    :global(.group:hover:not(:disabled)) .subrayado {
      animation: redibujar var(--duracion-media) var(--ease-viaje);
    }
  }

  /* La línea se va por la derecha y vuelve a salir por la izquierda. */
  @keyframes redibujar {
    40% {
      background-position: 100% 100%;
      background-size: 0 2px;
    }
    41% {
      background-position: 0 100%;
      background-size: 0 2px;
    }
  }
</style>
