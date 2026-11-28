import { error } from "@sveltejs/kit";
import { clubIdSchema, clubTabSchema } from "#lib/validators/club.validator";
import type { PageLoad } from "./$types";

export const ssr = false;

export const load: PageLoad = ({ params, url }) => {
    const id = clubIdSchema.safeParse(params.id);
    if (!id.success) error(404, "Club not found");
    return { id: id.data, tab: clubTabSchema.parse(url.searchParams.get("tab")) };
};
