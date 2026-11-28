<script lang="ts">
    import X from "@lucide/svelte/icons/x";
    import StateMessage from "#lib/components/snippets/StateMessage.svelte";
    import { favorites } from "#lib/stores/favorites";
    import { resolvePath } from "#lib/utils/route.utils";

    const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

    function saved(iso: string): string {
        const d = new Date(iso);
        return Number.isNaN(d.getTime()) ? "" : date.format(d);
    }
</script>

<svelte:head>
    <title>Favourite clubs · England Football Clubs</title>
</svelte:head>

<div class="mx-auto max-w-3xl p-4">
    <h1 class="font-display mb-3 text-3xl leading-tight font-bold">Favourite clubs</h1>

    {#if favorites.list.length === 0}
        <StateMessage
            title="No favourite clubs yet"
            body="Open a club page and press Add to favourites."
            action={{ href: resolvePath("/"), label: "Back to all clubs" }}
        />
    {:else}
        <ul class="bg-surface border-line rounded-surface divide-line divide-y border">
            {#each favorites.list as { club, savedAt } (club.id)}
                {@const when = saved(savedAt)}
                <li class="flex items-center">
                    <a
                        href={resolvePath(`/favorites/${club.id}`)}
                        class="hover:bg-line/50 flex min-h-14 min-w-0 flex-1 items-center gap-3 px-3 py-2"
                    >
                        {#if club.crest}
                            <img src={club.crest} alt="" width="32" height="32" class="size-8 object-contain" />
                        {/if}
                        <span class="min-w-0">
                            <span class="font-display block text-lg leading-tight font-semibold">{club.name}</span>
                            {#if when}
                                <span class="text-muted block text-sm">saved {when}</span>
                            {/if}
                        </span>
                    </a>
                    <button
                        type="button"
                        aria-label="Remove {club.name} from favourites"
                        onclick={() => favorites.toggle(club)}
                        class="text-muted hover:text-ink mr-1 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg"
                    >
                        <X aria-hidden="true" class="size-5" />
                    </button>
                </li>
            {/each}
        </ul>
    {/if}
</div>
