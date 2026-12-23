<script lang="ts">
  import "../app.css";
  import { page } from "$app/state";
  import { resolve } from "$app/paths";

  let { children } = $props();

  const secciones = [
    { ruta: "/", href: resolve("/"), nombre: "Hoy" },
    { ruta: "/solicitudes", href: resolve("/solicitudes"), nombre: "Solicitudes" },
    { ruta: "/empresas", href: resolve("/empresas"), nombre: "Empresas" },
  ];

  const actual = (ruta: string) =>
    ruta === "/" ? page.url.pathname === "/" : page.url.pathname.startsWith(ruta);
</script>

<header class="border-b border-curva bg-papel-alto">
  <nav class="mx-auto flex max-w-pagina gap-6 px-5 py-3" aria-label="Secciones del panel">
    {#each secciones as seccion (seccion.ruta)}
      <a
        href={seccion.href}
        aria-current={actual(seccion.ruta) ? "page" : undefined}
        class="font-semibold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-arcilla aria-[current=page]:text-monte aria-[current=page]:underline"
      >
        {seccion.nombre}
      </a>
    {/each}
  </nav>
</header>

<div class="mx-auto max-w-pagina px-5 py-8">
  {@render children()}
</div>
