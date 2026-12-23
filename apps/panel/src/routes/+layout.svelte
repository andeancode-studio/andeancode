<script lang="ts">
  import "../app.css";

  let { children } = $props();
</script>

<div class="mx-auto max-w-pagina px-5 py-8">
  {@render children()}
</div>
