<script lang="ts">
    import type { ClubDetail } from "#lib/types/club.types";

    interface Props {
        club: ClubDetail;
    }

    let { club }: Props = $props();

    const facts = $derived(
        [
            { label: "Founded", value: club.founded === null ? null : String(club.founded), long: false },
            { label: "Code", value: club.tla, long: false },
            { label: "Colours", value: club.clubColors, long: true },
        ].filter((f): f is { label: string; value: string; long: boolean } => Boolean(f.value)),
    );

    // Only http(s) may become an href; the field is third-party text.
    const website = $derived(club.website && /^https?:\/\//i.test(club.website) ? club.website : null);
    const websiteLabel = $derived(website?.replace(/^https?:\/\//i, "").replace(/\/$/, "") ?? "");
</script>

<div class="space-y-3.5">
    {#if facts.length > 0}
        <dl class="bg-surface border-line rounded-surface divide-line flex divide-x border">
            {#each facts as fact (fact.label)}
                <div class="flex min-w-0 flex-1 flex-col-reverse justify-end p-3">
                    <dt class="text-muted mt-1 text-xs">{fact.label}</dt>
                    <dd
                        class={[
                            "font-display leading-none font-semibold wrap-break-word",
                            fact.long ? "text-lg" : "text-[28px]",
                        ]}
                    >
                        {fact.value}
                    </dd>
                </div>
            {/each}
        </dl>
    {/if}

    {#if club.venue || club.address}
        <section class="bg-surface border-line rounded-surface border p-3" aria-labelledby="stadium">
            <h2 id="stadium" class="text-muted text-xs">Stadium</h2>
            {#if club.venue}
                <p class="font-display text-xl font-semibold">{club.venue}</p>
            {/if}
            {#if club.address}
                <p class="text-muted text-sm">{club.address}</p>
            {/if}
        </section>
    {/if}

    {#if club.coach}
        <section class="bg-surface border-line rounded-surface border p-3" aria-labelledby="coach">
            <h2 id="coach" class="text-muted text-xs">Coach</h2>
            <p class="font-display text-xl font-semibold">{club.coach.name}</p>
            {#if club.coach.nationality}
                <p class="text-muted text-sm">{club.coach.nationality}</p>
            {/if}
        </section>
    {/if}

    {#if website}
        <section class="bg-surface border-line rounded-surface border p-3" aria-labelledby="website">
            <h2 id="website" class="text-muted text-xs">Website</h2>
            <a
                href={website}
                target="_blank"
                rel="noopener"
                class="text-accent inline-flex min-h-11 max-w-full items-center font-semibold break-all underline underline-offset-2"
            >
                {websiteLabel}
                <span class="sr-only">(opens in a new tab)</span>
            </a>
        </section>
    {/if}
</div>
