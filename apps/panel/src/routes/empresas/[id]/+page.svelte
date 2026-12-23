<script lang="ts">
  import { resolve } from "$app/paths";
  import {
    ACTIVIDADES_TEXTO,
    BOTON,
    BOTON_SECUNDARIO,
    CAMPO,
    ENLACE,
    ETAPAS_TEXTO,
  } from "#lib/etiquetas.ts";

  let { data, form } = $props();
  const empresa = $derived(data.empresa);
  const errores = (formulario: string): Record<string, string[]> =>
    form && form.formulario === formulario && !form.ok ? form.errores : {};
  /** Lo que se había escrito en un formulario que volvió con error. */
  const escrito = (formulario: string, campo: string): string =>
    form && form.formulario === formulario && !form.ok ? (form.valores?.[campo] ?? "") : "";
  const tipos = Object.entries(ACTIVIDADES_TEXTO).filter(([tipo]) => tipo !== "cambio_etapa");
</script>

{#snippet error(formulario: string, campo: string)}
  {#if errores(formulario)[campo]}
    <span id={`error-${formulario}-${campo}`} class="text-arcilla">
      {errores(formulario)[campo]?.[0]}
    </span>
  {/if}
{/snippet}

<svelte:head>
  <title>{empresa.nombre} · Empresas</title>
</svelte:head>

<main>
  <p><a class={ENLACE} href={resolve("/empresas")}>Volver a empresas</a></p>
  <h1 class="mt-4 font-titulo text-3xl font-bold">{empresa.nombre}</h1>
  <p class="mt-2 text-tinta-suave">
    {ETAPAS_TEXTO[empresa.etapa]}{empresa.municipio ? ` · ${empresa.municipio}` : ""}
  </p>

  {#if form?.ok}
    <p class="mt-4 font-semibold text-monte" role="status">{form.mensaje}</p>
  {/if}

  <div class="mt-8 grid gap-10 lg:grid-cols-2">
    <section aria-labelledby="titulo-etapa">
      <h2 id="titulo-etapa" class="text-xl font-semibold">Etapa</h2>
      {#if data.etapasPosibles.length > 0}
        <form method="POST" action="?/etapa" class="mt-4 flex flex-wrap items-end gap-3">
          <label class="block">
            <span class="font-semibold">Pasar a</span>
            <select class={CAMPO} name="etapa" required>
              {#each data.etapasPosibles as etapa (etapa)}
                <option value={etapa}>{ETAPAS_TEXTO[etapa]}</option>
              {/each}
            </select>
          </label>
          <button class={BOTON}>Cambiar etapa</button>
        </form>
        {@render error("etapa", "etapa")}
      {/if}

      <h2 class="mt-8 text-xl font-semibold">Próximo paso</h2>
      <form method="POST" action="?/proximo" class="mt-4 grid gap-4">
        <label class="block">
          <span class="font-semibold">Qué hay que hacer</span>
          <input
            class={CAMPO}
            name="proximoPaso"
            maxlength="200"
            value={empresa.proximoPaso ?? ""}
          />
        </label>
        <label class="block">
          <span class="font-semibold">Cuándo (hora de Colombia)</span>
          <input
            class={CAMPO}
            type="datetime-local"
            name="proximoPasoEn"
            value={empresa.proximoPasoLocal}
            aria-describedby={errores("proximo").proximoPasoEn
              ? "error-proximo-proximoPasoEn"
              : undefined}
          />
          {@render error("proximo", "proximoPasoEn")}
        </label>
        <div><button class={BOTON}>Guardar próximo paso</button></div>
      </form>
    </section>

    <section aria-labelledby="titulo-datos">
      <h2 id="titulo-datos" class="text-xl font-semibold">Datos</h2>
      <form method="POST" action="?/datos" class="mt-4 grid gap-4">
        <label class="block">
          <span class="font-semibold">Nombre</span>
          <input class={CAMPO} name="nombre" required maxlength="120" value={empresa.nombre} />
          {@render error("datos", "nombre")}
        </label>
        <label class="block">
          <span class="font-semibold">Municipio</span>
          <input class={CAMPO} name="municipio" maxlength="80" value={empresa.municipio ?? ""} />
        </label>
        <label class="block">
          <span class="font-semibold">Sector</span>
          <input class={CAMPO} name="sector" maxlength="80" value={empresa.sector ?? ""} />
        </label>
        <label class="block">
          <span class="font-semibold">Notas</span>
          <textarea class={CAMPO} name="notas" rows="4" maxlength="2000"
            >{empresa.notas ?? ""}</textarea
          >
        </label>
        <div><button class={BOTON}>Guardar datos</button></div>
      </form>
    </section>
  </div>

  <section class="mt-10" aria-labelledby="titulo-contactos">
    <h2 id="titulo-contactos" class="text-xl font-semibold">Contactos</h2>
    {#if data.contactos.length === 0}
      <p class="mt-3 text-tinta-suave">Todavía no hay contactos.</p>
    {:else}
      <ul class="mt-3 divide-y divide-curva border-y border-curva">
        {#each data.contactos as contacto (contacto.id)}
          <li class="py-3">
            <p class="font-semibold">
              {contacto.nombre}{contacto.cargo ? ` · ${contacto.cargo}` : ""}
            </p>
            <p class="text-tinta-suave">
              {[contacto.correo, contacto.whatsapp].filter(Boolean).join(" · ") ||
                "Sin datos de contacto"}
              · {contacto.autorizaDatosEn ? "Autorizó sus datos" : "Sin autorización de datos"}
            </p>
          </li>
        {/each}
      </ul>
    {/if}
    <details class="mt-4 max-w-xl" open={form?.formulario === "contacto" && !form.ok}>
      <summary class="cursor-pointer font-semibold text-monte">Agregar contacto</summary>
      <form method="POST" action="?/contacto" class="mt-4 grid gap-4">
        <label class="block">
          <span class="font-semibold">Nombre</span>
          <input
            class={CAMPO}
            name="nombre"
            required
            maxlength="100"
            value={escrito("contacto", "nombre")}
          />
          {@render error("contacto", "nombre")}
        </label>
        <label class="block">
          <span class="font-semibold">Cargo</span>
          <input class={CAMPO} name="cargo" maxlength="80" value={escrito("contacto", "cargo")} />
        </label>
        <label class="block">
          <span class="font-semibold">Correo</span>
          <input
            class={CAMPO}
            type="email"
            name="correo"
            maxlength="254"
            value={escrito("contacto", "correo")}
          />
          {@render error("contacto", "correo")}
        </label>
        <label class="block">
          <span class="font-semibold">WhatsApp</span>
          <input class={CAMPO} type="tel" name="whatsapp" value={escrito("contacto", "whatsapp")} />
          {@render error("contacto", "whatsapp")}
        </label>
        <label class="flex items-start gap-2">
          <input
            type="checkbox"
            name="autoriza"
            class="mt-1 size-5"
            checked={escrito("contacto", "autoriza") === "on"}
          />
          <span>La persona autorizó el tratamiento de sus datos (Ley 1581)</span>
        </label>
        <div><button class={BOTON}>Agregar contacto</button></div>
      </form>
    </details>
  </section>

  <section class="mt-10" aria-labelledby="titulo-actividades">
    <h2 id="titulo-actividades" class="text-xl font-semibold">Actividades</h2>
    <form method="POST" action="?/actividad" class="mt-4 grid max-w-xl gap-4">
      <label class="block">
        <span class="font-semibold">Tipo</span>
        <select class={CAMPO} name="tipo" required>
          {#each tipos as [valor, nombre] (valor)}
            <option value={valor}>{nombre}</option>
          {/each}
        </select>
      </label>
      <label class="block">
        <span class="font-semibold">Qué pasó</span>
        <textarea
          class={CAMPO}
          name="resumen"
          rows="3"
          required
          maxlength="1000"
          value={escrito("actividad", "resumen")}></textarea>
        {@render error("actividad", "resumen")}
      </label>
      <label class="block">
        <span class="font-semibold">Cuándo (vacío es ahora)</span>
        <input class={CAMPO} type="datetime-local" name="ocurridaEn" />
        {@render error("actividad", "ocurridaEn")}
      </label>
      <div><button class={BOTON}>Registrar actividad</button></div>
    </form>
    {#if data.actividades.length > 0}
      <ol class="mt-6 divide-y divide-curva border-y border-curva">
        {#each data.actividades as actividad (actividad.id)}
          <li class="py-3">
            <p class="font-semibold">
              {ACTIVIDADES_TEXTO[actividad.tipo]}
              <span class="font-normal text-tinta-suave">· {actividad.cuando}</span>
            </p>
            <p class="whitespace-pre-line">{actividad.resumen}</p>
          </li>
        {/each}
      </ol>
    {/if}
  </section>

  {#if data.enlaces.length > 0}
    <section class="mt-10" aria-labelledby="titulo-enlaces">
      <h2 id="titulo-enlaces" class="text-xl font-semibold">Enlaces ?r=</h2>
      <ul class="mt-3">
        {#each data.enlaces as enlace (enlace.id)}
          <li><code>{enlace.codigo}</code>{enlace.demo ? ` · ${enlace.demo}` : ""}</li>
        {/each}
      </ul>
    </section>
  {/if}

  <section class="mt-16 max-w-xl border-t border-curva pt-6" aria-labelledby="titulo-suprimir">
    <h2 id="titulo-suprimir" class="text-xl font-semibold">Suprimir datos (Ley 1581)</h2>
    <p class="mt-2 text-tinta-suave">
      Borra la empresa, sus contactos, actividades, enlaces y solicitudes, y quita sus datos de la
      auditoría. No se puede deshacer. Úselo cuando el titular pida que borremos sus datos.
    </p>
    <form method="POST" action="?/suprimir" class="mt-4 grid gap-4">
      <label class="block">
        <span class="font-semibold">Escriba «{empresa.nombre}» para confirmar</span>
        <input class={CAMPO} name="confirmacion" required autocomplete="off" />
        {@render error("suprimir", "confirmacion")}
      </label>
      <div><button class={BOTON_SECUNDARIO}>Suprimir definitivamente</button></div>
    </form>
  </section>
</main>
