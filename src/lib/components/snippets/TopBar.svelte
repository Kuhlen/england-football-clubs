<script lang="ts">
    import { navigating } from "$app/state";
    import Moon from "@lucide/svelte/icons/moon";
    import Sun from "@lucide/svelte/icons/sun";
    import { resolvePath } from "../../utils/route.utils";
    import { theme } from "../../stores/theme.svelte";

    // Hydration renders light; adopt the class set by the app.html script.
    $effect(() => {
        theme.sync();
    });

    const linkClass =
        "inline-flex min-h-11 items-center rounded-lg px-3 font-medium text-ink hover:bg-line active:bg-line/70";
</script>

<header class="border-line bg-surface flex items-center gap-2 border-b px-4 py-2">
    <a
        href={resolvePath("/")}
        class="font-display text-ink inline-flex min-h-11 items-center rounded-lg text-xl font-bold tracking-wide"
    >
        England Football Clubs
    </a>
    <p aria-live="polite" class="text-muted text-sm">
        {#if navigating.to}Loading…{/if}
    </p>
    <nav aria-label="Main" class="ml-auto flex items-center gap-1">
        <a href={resolvePath("/favorites")} class={linkClass}>Favourites</a>
        <button
            type="button"
            aria-label="Switch theme"
            aria-pressed={theme.current === "dark"}
            onclick={() => theme.toggle()}
            class="text-ink hover:bg-line active:bg-line/70 inline-grid size-11 place-items-center rounded-lg"
        >
            <Moon aria-hidden="true" class="size-5 dark:hidden" />
            <Sun aria-hidden="true" class="hidden size-5 dark:block" />
        </button>
    </nav>
</header>
