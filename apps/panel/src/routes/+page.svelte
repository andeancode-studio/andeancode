<script lang="ts">
  import type { Etapa } from "@andeancode/dominio";

  let { data } = $props();

  const etapas: Record<Etapa, string> = {
    nuevo: "Nuevo",
    contactado: "Contactado",
    demo_vista: "Demo vista",
    reunion: "Reunión",
    propuesta: "Propuesta",
    cliente: "Cliente",
    en_pausa: "En pausa",
    descartada: "Descartada",
  };

  const servicios: Record<string, string> = {
    pagina_web: "Página web",
    aplicacion: "Aplicación",
    mantenimiento: "Mantenimiento",
    otro: "Otro",
  };
</script>

<svelte:head>
  <title>Hoy · Panel de AndeanCode</title>
</svelte:head>

<main>
  <h1 class="font-titulo text-3xl font-bold">Hoy</h1>
  <p class="mt-2 text-tinta-suave">Hola, {data.nombre}. Esto es lo que hay que atender.</p>

  <section class="mt-10" aria-labelledby="titulo-solicitudes">
    <h2 id="titulo-solicitudes" class="text-xl font-semibold">
      Solicitudes nuevas ({data.solicitudes.length})
    </h2>
    {#if data.solicitudes.length === 0}
      <p class="mt-3 text-tinta-suave">No hay solicitudes sin revisar.</p>
    {:else}
      <ul class="mt-3 divide-y divide-curva border-y border-curva">
        {#each data.solicitudes as solicitud (solicitud.id)}
          <li class="py-3">
            <p class="font-semibold">{solicitud.negocio}</p>
            <p class="text-tinta-suave">
              {solicitud.nombre} · {solicitud.municipio} · {servicios[solicitud.servicio] ??
                solicitud.servicio} · {solicitud.recibida}
            </p>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <section class="mt-10" aria-labelledby="titulo-pendientes">
    <h2 id="titulo-pendientes" class="text-xl font-semibold">
      Próximos pasos para hoy ({data.pendientes.length})
    </h2>
    {#if data.pendientes.length === 0}
      <p class="mt-3 text-tinta-suave">Nada pendiente para hoy.</p>
    {:else}
      <ul class="mt-3 divide-y divide-curva border-y border-curva">
        {#each data.pendientes as empresa (empresa.id)}
          <li class="py-3">
            <p class="font-semibold">
              {empresa.nombre}
              <span class="font-normal text-tinta-suave">· {etapas[empresa.etapa]}</span>
            </p>
            <p>
              {empresa.proximoPaso}
              <span class={empresa.vencido ? "font-semibold text-arcilla" : "text-tinta-suave"}>
                · {empresa.vencido ? "Vencido desde" : "Para"}
                {empresa.cuando}
              </span>
            </p>
          </li>
        {/each}
      </ul>
    {/if}
  </section>

  <section class="mt-10" aria-labelledby="titulo-visitas">
    <h2 id="titulo-visitas" class="text-xl font-semibold">
      Visitas a las demos esta semana ({data.visitas.length})
    </h2>
    {#if data.visitas.length === 0}
      <p class="mt-3 text-tinta-suave">Ningún prospecto ha abierto su enlace en 7 días.</p>
    {:else}
      <ul class="mt-3 divide-y divide-curva border-y border-curva">
        {#each data.visitas as visita (visita.empresaId)}
          <li class="py-3">
            <p class="font-semibold">{visita.nombre}</p>
            <p class="text-tinta-suave">
              {visita.visitas}
              {visita.visitas === 1 ? "visita" : "visitas"} · la última, {visita.ultima}
            </p>
          </li>
        {/each}
      </ul>
    {/if}
  </section>
</main>
