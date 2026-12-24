<script lang="ts">
  import { resolve } from "$app/paths";
  import {
    BOTON,
    BOTON_SECUNDARIO,
    ENLACE,
    ESTADOS_TEXTO,
    SERVICIOS_TEXTO,
  } from "#lib/etiquetas.ts";

  let { data, form } = $props();
  const solicitud = $derived(data.solicitud);
</script>

<svelte:head>
  <title>{solicitud.negocio} · Solicitudes</title>
</svelte:head>

<main>
  <p><a class={ENLACE} href={resolve("/solicitudes")}>Volver a solicitudes</a></p>
  <h1 class="mt-4 font-titulo text-3xl font-bold">{solicitud.negocio}</h1>
  <p class="mt-2 text-tinta-suave">
    {ESTADOS_TEXTO[solicitud.estado]} · recibida el {solicitud.recibida}
  </p>

  {#if form?.mensaje}
    <p class="mt-4 font-semibold text-monte" role="status">{form.mensaje}</p>
  {/if}

  <dl class="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[max-content_1fr]">
    <dt class="font-semibold">Nombre</dt>
    <dd>{solicitud.nombre}</dd>
    <dt class="font-semibold">Correo</dt>
    <dd>{solicitud.correo ?? "No lo dejó"}</dd>
    <dt class="font-semibold">WhatsApp</dt>
    <dd>{solicitud.whatsapp ?? "No lo dejó"}</dd>
    <dt class="font-semibold">Municipio</dt>
    <dd>{solicitud.municipio}</dd>
    <dt class="font-semibold">Servicio</dt>
    <dd>{SERVICIOS_TEXTO[solicitud.servicio]}</dd>
    <dt class="font-semibold">Página de origen</dt>
    <dd>{solicitud.paginaOrigen}</dd>
    <dt class="font-semibold">Enlace ?r=</dt>
    <dd>{solicitud.ref ?? "Ninguno"}</dd>
  </dl>

  <h2 class="mt-8 text-xl font-semibold">Mensaje</h2>
  <p class="mt-2 whitespace-pre-line">{solicitud.mensaje}</p>

  <div class="mt-8 flex flex-wrap gap-3">
    {#if solicitud.empresaId}
      <a class={BOTON} href={resolve("/empresas/[id]", { id: solicitud.empresaId })}>
        Ver la empresa
      </a>
    {:else}
      <form method="POST" action="?/convertir">
        <button class={BOTON}>Convertir en empresa</button>
      </form>
    {/if}
    {#if solicitud.estado === "nueva"}
      <form method="POST" action="?/revisar">
        <button class={BOTON_SECUNDARIO}>Marcar como revisada</button>
      </form>
    {/if}
    {#if solicitud.estado !== "descartada" && solicitud.estado !== "convertida"}
      <form method="POST" action="?/descartar">
        <button class={BOTON_SECUNDARIO}>Descartar</button>
      </form>
    {/if}
  </div>
</main>
