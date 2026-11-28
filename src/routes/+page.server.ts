import { redirect } from "@sveltejs/kit";
import { clubsService } from "#lib/server/domains/clubs/clubs.service";
import { errorTitle } from "#lib/utils/error-copy.utils";
import { matchesQuery } from "#lib/utils/club.utils";
import { resolvePath } from "#lib/utils/route.utils";
import { homeQuerySchema } from "#lib/validators/club.validator";
import type { ClubSummary } from "#lib/types/club.types";
import type { PageServerLoad } from "./$types";

interface HomeData {
    league: "pl" | "elc";
    q: string;
    leagues: { PL: ClubSummary[]; ELC: ClubSummary[] } | null;
    error: string | null;
}

export const load: PageServerLoad = async ({ url, fetch, setHeaders }): Promise<HomeData> => {
    const { league, q } = homeQuerySchema.parse({
        league: url.searchParams.get("league"),
        q: url.searchParams.get("q") ?? "",
    });

    // One canonical URL per query keeps shared links and CDN cache keys stable.
    if ((url.searchParams.get("q") ?? "") !== q) {
        const params = new URLSearchParams(url.searchParams);
        if (q) params.set("q", q);
        else params.delete("q");
        const qs = params.toString();
        redirect(308, resolvePath("/") + (qs ? `?${qs}` : ""));
    }

    const [pl, elc] = await Promise.all([clubsService.listLeague("PL", fetch), clubsService.listLeague("ELC", fetch)]);

    if (!pl.success || !elc.success) {
        const limited = [pl, elc].some((r) => !r.success && r.code === "RATE_LIMITED");
        return { league, q, leagues: null, error: errorTitle(limited ? "RATE_LIMITED" : undefined) };
    }

    setHeaders({ "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" });

    // A query hitting one league only lands on that league's tab.
    let active = league;
    if (q) {
        const inPl = pl.data.some((c) => matchesQuery(c, q));
        const inElc = elc.data.some((c) => matchesQuery(c, q));
        if (inPl !== inElc) active = inPl ? "pl" : "elc";
    }

    return { league: active, q, leagues: { PL: pl.data, ELC: elc.data }, error: null };
};
