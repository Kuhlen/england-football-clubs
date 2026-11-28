<script lang="ts">
    import { resolvePath } from "#lib/utils/route.utils";
    import type { ClubSummary } from "#lib/types/club.types";

    interface Props {
        clubs: ClubSummary[];
    }

    let { clubs }: Props = $props();
</script>

<ul class="bg-surface border-line rounded-surface divide-line divide-y border">
    {#each clubs as club (club.id)}
        <li>
            <a
                href={resolvePath(`/club/${club.id}`)}
                class="hover:bg-line/50 flex min-h-14 items-center gap-3 px-3 py-2"
            >
                {#if club.crest}
                    <img src={club.crest} alt="" width="32" height="32" loading="lazy" class="size-8 object-contain" />
                {/if}
                <span class="min-w-0">
                    <span class="font-display block text-lg leading-tight font-semibold">{club.name}</span>
                    {#if club.venue}
                        <span class="text-muted block text-sm">{club.venue}</span>
                    {/if}
                </span>
                {#if club.founded}
                    <span class="text-muted ml-auto text-right text-xs leading-none">
                        founded
                        <span class="font-display text-ink block text-[19px] font-bold tabular-nums">
                            {club.founded}
                        </span>
                    </span>
                {/if}
            </a>
        </li>
    {/each}
</ul>
