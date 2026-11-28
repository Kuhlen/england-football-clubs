<script lang="ts">
    interface Props {
        title: string;
        body?: string;
        action?: { href: string; label: string };
    }

    let { title, body, action }: Props = $props();
</script>

<section class="border-line bg-surface rounded-surface border p-5" role="status">
    <h2 class="font-display text-xl font-bold">{title}</h2>
    {#if body}
        <p class="text-muted mt-1">{body}</p>
    {/if}
    {#if action}
        <a
            href={action.href}
            class="bg-accent mt-4 inline-flex min-h-11 items-center rounded-lg px-4 font-semibold text-white hover:opacity-90 dark:text-black"
        >
            {action.label}
        </a>
    {/if}
</section>
