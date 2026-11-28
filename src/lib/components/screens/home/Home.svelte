<script lang="ts">
    import Search from "@lucide/svelte/icons/search";
    import StateMessage from "#lib/components/snippets/StateMessage.svelte";
    import { favorites } from "#lib/stores/favorites";
    import { ERROR_BODY, errorTitle } from "#lib/utils/error-copy.utils";
    import { matchesQuery, normalizeQuery } from "#lib/utils/club.utils";
    import { resolvePath } from "#lib/utils/route.utils";
    import type { ClubSummary } from "#lib/types/club.types";
    import LeagueClubList from "./LeagueClubList.svelte";

    interface Props {
        league: "pl" | "elc";
        q: string;
        leagues: { PL: ClubSummary[]; ELC: ClubSummary[] } | null;
        error: string | null;
    }

    let { league, q, leagues, error }: Props = $props();

    // Writable derived: follows the server value after navigation, typing overrides it.
    let query = $derived(q);

    const nq = $derived(normalizeQuery(query));
    const pl = $derived(leagues?.PL.filter((c) => matchesQuery(c, nq)) ?? []);
    const elc = $derived(leagues?.ELC.filter((c) => matchesQuery(c, nq)) ?? []);
    const active = $derived.by(() => {
        if (nq && (pl.length === 0) !== (elc.length === 0)) return pl.length > 0 ? "pl" : "elc";
        return league;
    });
    const clubs = $derived(active === "pl" ? pl : elc);

    const tabs = $derived([
        { code: "pl", label: "Premier League", count: pl.length },
        { code: "elc", label: "Championship", count: elc.length },
    ]);

    function tabHref(code: string): string {
        const qs = nq ? `&q=${encodeURIComponent(nq)}` : "";
        return `${resolvePath("/")}?league=${code}${qs}`;
    }
</script>

<svelte:head>
    <title>Football clubs in England · England Football Clubs</title>
</svelte:head>

<div class="mx-auto max-w-3xl p-4">
    <h1 class="font-display mb-3 text-3xl leading-tight font-bold">Football clubs in England</h1>

    {#if favorites.list.length > 0}
        <nav aria-label="Favourite clubs" class="mb-3">
            <ul class="flex flex-wrap gap-2">
                {#each favorites.list as { club } (club.id)}
                    <li>
                        <a
                            href={resolvePath(`/favorites/${club.id}`)}
                            class="border-line bg-surface hover:border-ink inline-flex min-h-11 items-center rounded-lg border-[1.5px] px-3 text-sm font-semibold"
                        >
                            {club.shortName || club.name}
                        </a>
                    </li>
                {/each}
            </ul>
        </nav>
    {/if}

    {#if error || !leagues}
        <StateMessage
            title={error ?? errorTitle(undefined)}
            body={ERROR_BODY}
            action={{ href: resolvePath("/favorites"), label: "Open favourites" }}
        />
    {:else}
        <form method="GET" role="search" action={resolvePath("/")} class="flex flex-wrap items-end gap-2">
            <input type="hidden" name="league" value={active} />
            <div class="min-w-0 flex-1">
                <label for="q" class="mb-1 block text-sm font-medium">Filter by club name</label>
                <div
                    class="bg-surface border-line text-muted focus-within:border-accent focus-within:outline-accent rounded-surface flex h-11 items-center gap-2 border-[1.5px] px-3 focus-within:outline-2 focus-within:outline-offset-2"
                >
                    <Search aria-hidden="true" class="size-[18px] shrink-0" />
                    <input
                        id="q"
                        name="q"
                        type="search"
                        autocomplete="off"
                        maxlength="50"
                        bind:value={query}
                        class="text-ink h-full min-w-0 flex-1 bg-transparent outline-none"
                    />
                </div>
            </div>
            <button
                type="submit"
                class="bg-accent min-h-11 rounded-lg px-4 font-semibold text-white hover:opacity-90 dark:text-black"
            >
                Filter
            </button>
        </form>

        <nav aria-label="League" class="border-line mt-3 mb-3 flex gap-6 border-b">
            {#each tabs as tab (tab.code)}
                <a
                    href={tabHref(tab.code)}
                    aria-current={active === tab.code ? "page" : undefined}
                    data-sveltekit-reset="false"
                    data-sveltekit-replacestate
                    class="text-muted aria-[current=page]:text-ink aria-[current=page]:border-accent inline-flex min-h-11 items-center border-b-[3px] border-transparent font-semibold"
                >
                    {tab.label}
                    <span class="font-display ml-1 font-semibold">{tab.count}</span>
                </a>
            {/each}
        </nav>

        {#if clubs.length > 0}
            <LeagueClubList {clubs} />
        {:else}
            {#if nq}
                <StateMessage
                    title={`No club matches "${nq}"`}
                    action={{ href: resolvePath("/"), label: "Clear filter" }}
                />
            {:else}
                <StateMessage title="No clubs in this league yet" />
            {/if}
        {/if}
    {/if}
</div>
