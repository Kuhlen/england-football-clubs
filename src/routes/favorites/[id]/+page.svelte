<script lang="ts">
    import Club from "#lib/components/screens/club/Club.svelte";
    import StateMessage from "#lib/components/snippets/StateMessage.svelte";
    import { favorites } from "#lib/stores/favorites";
    import { resolvePath } from "#lib/utils/route.utils";

    let { data } = $props();

    // ssr=false: runs client-only, so state is loaded before the first paint.
    favorites.init();

    const snapshot = $derived(favorites.get(data.id));
</script>

<svelte:head>
    {#if !snapshot}
        <title>England Football Clubs</title>
    {/if}
</svelte:head>

{#if snapshot}
    <Club
        club={snapshot.club}
        tab={data.tab}
        tabHref={(tab) => `?tab=${tab}`}
        favorite={{ active: true, toggle: () => favorites.toggle(snapshot.club) }}
    />
{:else}
    <div class="mx-auto max-w-3xl p-4">
        <StateMessage
            title="This club is not in your favourites"
            action={{ href: resolvePath("/"), label: "Back to all clubs" }}
        />
    </div>
{/if}
