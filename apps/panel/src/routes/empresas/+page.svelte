<script lang="ts">
  import { resolve } from "$app/paths";
  import { BOTON, CAMPO, ENLACE, ETAPAS_TEXTO } from "#lib/etiquetas.ts";

  let { data, form } = $props();
  const errores = $derived(form && !form.ok ? form.errores : {});
</script>

<svelte:head>
  <title>Empresas · Panel de AndeanCode</title>
</svelte:head>

<main>
  <h1 class="font-titulo text-3xl font-bold">Empresas</h1>

  <nav class="mt-6 flex flex-wrap gap-4" aria-label="Filtrar por etapa">
    <a class={ENLACE} href={resolve("/empresas")} aria-current={data.etapa ? undefined : "page"}>
      Todas
    </a>
    {#each Object.entries(ETAPAS_TEXTO) as [valor, nombre] (valor)}
      <a
        class={ENLACE}
        href={resolve(`/empresas?etapa=${valor}`)}
        aria-current={data.etapa === valor ? "page" : undefined}
      >
        {nombre}
      </a>
    {/each}
  </nav>

  {#if data.empresas.length === 0}
    <p class="mt-6 text-tinta-suave">No hay empresas en esta lista.</p>
  {:else}
    <ul class="mt-6 divide-y divide-curva border-y border-curva">
      {#each data.empresas as empresa (empresa.id)}
        <li class="py-3">
          <a class={ENLACE} href={resolve("/empresas/[id]", { id: empresa.id })}>
            {empresa.nombre}
          </a>
          <p class="text-tinta-suave">
            {ETAPAS_TEXTO[empresa.etapa]}{empresa.municipio ? ` · ${empresa.municipio}` : ""}
          </p>
        </li>
      {/each}
    </ul>
  {/if}

  <section class="mt-10 max-w-xl" aria-labelledby="titulo-nueva">
    <h2 id="titulo-nueva" class="text-xl font-semibold">Nueva empresa</h2>
    <form method="POST" action="?/crear" class="mt-4 grid gap-4">
      <label class="block">
        <span class="font-semibold">Nombre</span>
        <input
          class={CAMPO}
          name="nombre"
          required
          maxlength="120"
          value={form?.nombre ?? ""}
          aria-invalid={errores.nombre ? "true" : undefined}
          aria-describedby={errores.nombre ? "error-nombre" : undefined}
        />
        {#if errores.nombre}<span id="error-nombre" class="text-arcilla">
            {errores.nombre[0]}
          </span>{/if}
      </label>
      <label class="block">
        <span class="font-semibold">Municipio</span>
        <input class={CAMPO} name="municipio" maxlength="80" />
      </label>
      <label class="block">
        <span class="font-semibold">Sector</span>
        <input class={CAMPO} name="sector" maxlength="80" />
      </label>
      <div><button class={BOTON}>Crear empresa</button></div>
    </form>
  </section>
</main>
