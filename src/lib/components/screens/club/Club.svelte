<script lang="ts">
    import Heart from "@lucide/svelte/icons/heart";
    import type { ClubDetail } from "#lib/types/club.types";
    import ClubProfile from "./ClubProfile.svelte";
    import ClubSquad from "./ClubSquad.svelte";

    type Tab = "profile" | "squad";

    interface Props {
        club: ClubDetail;
        tab: Tab;
        tabHref: (tab: Tab) => string;
        // null until mounted: the toggle needs JS, so SSR renders none.
        favorite: { active: boolean; toggle: () => void } | null;
    }

    let { club, tab, tabHref, favorite }: Props = $props();

    const tabs: { code: Tab; label: string }[] = [
        { code: "profile", label: "Profile" },
        { code: "squad", label: "Squad" },
    ];
</script>

<svelte:head>
    <title>{club.name} · England Football Clubs</title>
</svelte:head>

<header class="bg-surface border-line border-b px-4 pt-4">
    <div class="mx-auto max-w-3xl">
        <div class="flex flex-wrap items-center gap-x-3.5 gap-y-3">
            {#if club.crest}
                <img src={club.crest} alt="" width="68" height="68" class="size-[68px] shrink-0 object-contain" />
            {/if}
            <h1 class="font-display min-w-0 flex-1 text-[32px] leading-none font-bold wrap-break-word">
                {club.name}
            </h1>
            {#if favorite}
                <button
                    type="button"
                    aria-pressed={favorite.active}
                    onclick={favorite.toggle}
                    class="border-line hover:border-ink aria-pressed:bg-accent aria-pressed:border-accent inline-flex min-h-11 items-center gap-1.5 rounded-lg border-[1.5px] px-3.5 font-semibold aria-pressed:text-white dark:aria-pressed:text-black"
                >
                    <Heart aria-hidden="true" class={["size-[18px]", favorite.active && "fill-current"]} />
                    {favorite.active ? "In favourites" : "Add to favourites"}
                </button>
            {/if}
        </div>

        <nav aria-label="Club sections" class="mt-4 flex gap-6">
            {#each tabs as t (t.code)}
                <a
                    href={tabHref(t.code)}
                    aria-current={tab === t.code ? "page" : undefined}
                    data-sveltekit-reset="false"
                    data-sveltekit-replacestate
                    class="text-muted aria-[current=page]:text-ink aria-[current=page]:border-accent inline-flex min-h-11 items-center border-b-[3px] border-transparent font-semibold"
                >
                    {t.label}
                </a>
            {/each}
        </nav>
    </div>
</header>

<div class="mx-auto max-w-3xl p-4">
    {#if tab === "squad"}
        <ClubSquad squad={club.squad} />
    {:else}
        <ClubProfile {club} />
    {/if}
</div>
