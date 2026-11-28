<script lang="ts">
    import Home from "#lib/components/screens/home/Home.svelte";

    let { data } = $props();
</script>

<Home league={data.league} q={data.q} leagues={data.leagues} error={data.error} />
