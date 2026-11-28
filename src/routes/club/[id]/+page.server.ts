import { error } from "@sveltejs/kit";
import { clubsService } from "#lib/server/domains/clubs/clubs.service";
import { errorTitle } from "#lib/utils/error-copy.utils";
import { clubIdSchema, clubTabSchema } from "#lib/validators/club.validator";
import type { ClubDetail } from "#lib/types/club.types";
import type { PageServerLoad } from "./$types";

interface ClubData {
    club: ClubDetail | null;
    tab: "profile" | "squad";
    error: string | null;
}

export const load: PageServerLoad = async ({ params, url, fetch, setHeaders }): Promise<ClubData> => {
    const id = clubIdSchema.safeParse(params.id);
    if (!id.success) error(404, "Club not found");

    const tab = clubTabSchema.parse(url.searchParams.get("tab"));
    const res = await clubsService.getClub(id.data, fetch);

    if (!res.success) {
        if (res.code === "NOT_FOUND") error(404, "Club not found");
        // Failure stays 200 and uncached so a CDN never pins the error.
        return { club: null, tab, error: errorTitle(res.code) };
    }

    setHeaders({ "cache-control": "public, s-maxage=86400, stale-while-revalidate=604800" });
    return { club: res.data, tab, error: null };
};
