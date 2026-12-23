<script lang="ts">
  let { data } = $props();

  const nombres: Record<(typeof data.etapas)[number], string> = {
    nuevo: "Nuevo",
    contactado: "Contactado",
    demo_vista: "Demo vista",
    reunion: "Reunión",
    propuesta: "Propuesta",
    cliente: "Cliente",
  };
</script>

<svelte:head>
  <title>Panel de AndeanCode</title>
</svelte:head>

<main>
  <h1 class="font-titulo text-3xl font-bold">Panel de AndeanCode</h1>
  <p class="mt-2 text-tinta-suave">Sesión de {data.correo}</p>
  <h2 class="mt-8 text-xl font-semibold">Etapas de un prospecto</h2>
  <ol class="mt-3 list-inside list-decimal">
    {#each data.etapas as etapa (etapa)}
      <li>{nombres[etapa]}</li>
    {/each}
  </ol>
</main>
