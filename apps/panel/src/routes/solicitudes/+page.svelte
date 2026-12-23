<script lang="ts">
  import { resolve } from "$app/paths";
  import { ENLACE, ESTADOS_TEXTO, SERVICIOS_TEXTO } from "#lib/etiquetas.ts";

  let { data } = $props();

  const filtros = [
    { valor: null, nombre: "Todas" },
    { valor: "nueva", nombre: "Nuevas" },
    { valor: "revisada", nombre: "Revisadas" },
    { valor: "convertida", nombre: "Convertidas" },
    { valor: "descartada", nombre: "Descartadas" },
  ];
</script>

<svelte:head>
  <title>Solicitudes · Panel de AndeanCode</title>
</svelte:head>

<main>
  <h1 class="font-titulo text-3xl font-bold">Solicitudes</h1>
  <p class="mt-2 text-tinta-suave">Lo que llega por el formulario de la página.</p>

  <nav class="mt-6 flex flex-wrap gap-4" aria-label="Filtrar por estado">
    {#each filtros as filtro (filtro.nombre)}
      <a
        class={ENLACE}
        href={filtro.valor
          ? resolve(`/solicitudes?estado=${filtro.valor}`)
          : resolve("/solicitudes")}
        aria-current={data.estado === filtro.valor ? "page" : undefined}
      >
        {filtro.nombre}
      </a>
    {/each}
  </nav>

  {#if data.solicitudes.length === 0}
    <p class="mt-6 text-tinta-suave">No hay solicitudes en esta lista.</p>
  {:else}
    <ul class="mt-6 divide-y divide-curva border-y border-curva">
      {#each data.solicitudes as solicitud (solicitud.id)}
        <li class="py-3">
          <a class={ENLACE} href={resolve("/solicitudes/[id]", { id: solicitud.id })}>
            {solicitud.negocio}
          </a>
          <p class="text-tinta-suave">
            {solicitud.nombre} · {solicitud.municipio} · {SERVICIOS_TEXTO[solicitud.servicio]} ·
            {ESTADOS_TEXTO[solicitud.estado]} · {solicitud.recibida}
          </p>
        </li>
      {/each}
    </ul>
  {/if}
</main>
