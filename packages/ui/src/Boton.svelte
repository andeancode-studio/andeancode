<script lang="ts">
  import type { Snippet } from "svelte";

  interface Props {
    href: string;
    children: Snippet;
  }

  let { href, children }: Props = $props();
</script>

<!-- eslint-disable svelte/no-navigation-without-resolve -- este botón también se usa en Astro -->
<a
  {href}
  class="inline-flex min-h-11 items-center rounded-boton bg-monte px-5 font-semibold text-papel-alto hover:bg-monte-oscuro focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-arcilla"
>
  {@render children()}
</a>
