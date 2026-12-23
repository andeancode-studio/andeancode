<script lang="ts">
  import { page } from "$app/state";
</script>

<svelte:head>
  <title>Error {page.status} | Panel de AndeanCode</title>
</svelte:head>

<main>
  <h1 class="font-titulo text-3xl font-bold">Error {page.status}</h1>
  <p class="mt-2">{page.error?.message}</p>
</main>
