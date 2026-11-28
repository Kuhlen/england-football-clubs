<script lang="ts">
    import "../app.css";
    import { onMount } from "svelte";
    import { navigating } from "$app/state";
    import { favorites } from "#lib/stores/favorites";
    import TopBar from "#lib/components/snippets/TopBar.svelte";

    let { children } = $props();

    onMount(() => favorites.init());
</script>

<TopBar />
<main aria-busy={navigating.to ? "true" : "false"}>
    {@render children()}
</main>
