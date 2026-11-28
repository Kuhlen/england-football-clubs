<script lang="ts">
    import { onMount } from "svelte";
    import Club from "#lib/components/screens/club/Club.svelte";
    import StateMessage from "#lib/components/snippets/StateMessage.svelte";
    import { favorites } from "#lib/stores/favorites";
    import { ERROR_BODY } from "#lib/utils/error-copy.utils";
    import { resolvePath } from "#lib/utils/route.utils";

    let { data } = $props();

    // SSR has no JS-free toggle, so the button appears after mount.
    let mounted = $state(false);
    onMount(() => {
        mounted = true;
    });

    // Getter keeps `active` reactive; the object itself is created once.
    const favorite = {
        get active(): boolean {
            return data.club ? favorites.has(data.club.id) : false;
        },
        toggle(): void {
            if (data.club) favorites.toggle(data.club);
        },
    };
</script>

<svelte:head>
    {#if !data.club}
        <title>England Football Clubs</title>
    {/if}
</svelte:head>

{#if data.club}
    <Club club={data.club} tab={data.tab} tabHref={(tab) => `?tab=${tab}`} favorite={mounted ? favorite : null} />
{:else}
    <div class="mx-auto max-w-3xl p-4">
        <StateMessage
            title={data.error ?? ""}
            body={ERROR_BODY}
            action={{ href: resolvePath("/favorites"), label: "Open favourites" }}
        />
    </div>
{/if}
