<script lang="ts">
    import { POSITION_LABEL, positionGroup } from "#lib/utils/club.utils";
    import type { Player, PositionGroup } from "#lib/types/club.types";

    interface Props {
        squad: Player[];
    }

    let { squad }: Props = $props();

    const ORDER: PositionGroup[] = ["goalkeeper", "defender", "midfielder", "attacker", "other"];

    // Unnumbered players sink to the bottom of their group.
    const byNumber = (a: Player, b: Player): number =>
        (a.shirtNumber ?? Infinity) - (b.shirtNumber ?? Infinity) || a.name.localeCompare(b.name, "en");

    const groups = $derived(
        ORDER.map((code) => ({
            code,
            players: squad.filter((p) => positionGroup(p.position) === code).sort(byNumber),
        })).filter((g) => g.players.length > 0),
    );
</script>

{#if groups.length === 0}
    <p class="text-muted">Squad not available yet.</p>
{:else}
    {#each groups as group (group.code)}
        <section aria-labelledby={`pos-${group.code}`}>
            <h2 id={`pos-${group.code}`} class="text-muted mt-4 mb-1.5 text-[13px] font-semibold first:mt-0">
                {POSITION_LABEL[group.code]}
            </h2>
            <ul class="bg-surface border-line rounded-surface divide-line divide-y border">
                {#each group.players as player (player.id)}
                    <li class="flex min-h-13 items-center gap-3 px-3 py-2">
                        <span
                            class="font-display text-accent w-9 shrink-0 text-right text-[26px] leading-none font-bold tabular-nums"
                        >
                            {#if player.shirtNumber !== null}
                                <span class="sr-only">Number </span>{player.shirtNumber}
                            {/if}
                        </span>
                        <span class="min-w-0">
                            <span class="block font-semibold">{player.name}</span>
                            {#if player.nationality}
                                <span class="text-muted block text-sm">{player.nationality}</span>
                            {/if}
                        </span>
                    </li>
                {/each}
            </ul>
        </section>
    {/each}
{/if}
