<script lang="ts">
    import { favorites } from "#lib/stores/favorites";
    import Favorites from "#lib/components/screens/favorites/Favorites.svelte";

    // ssr=false: runs client-only, so state is loaded before the first paint.
    favorites.init();
</script>

<Favorites />
