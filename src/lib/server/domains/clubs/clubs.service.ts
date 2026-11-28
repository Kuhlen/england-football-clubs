import type { ClubDetail, ClubSummary, LeagueCode } from "../../../types/club.types";
import type { ServiceRes } from "../../../types/response.types";
import { clubDetailApiSchema, teamsApiSchema } from "../../../validators/club.validator";
import { createLogger } from "../../shared/logger";
import { fdGet } from "./football-data.client";

const log = createLogger("ClubsService");

type Fail = Extract<ServiceRes<never>, { success: false }>;

function failFor(status: number): Fail {
    if (status === 429) return { success: false, code: "RATE_LIMITED", message: "football-data rate limit reached" };
    // football-data answers 400 for out-of-range ids.
    if (status === 404 || status === 400) return { success: false, code: "NOT_FOUND", message: "Club not found" };
    return { success: false, code: "UPSTREAM", message: "Club data is unavailable" };
}

const byName = (a: ClubSummary, b: ClubSummary): number => a.name.localeCompare(b.name, "en");

export const clubsService = {
    async listLeague(code: LeagueCode, fetchFn: typeof fetch): Promise<ServiceRes<ClubSummary[]>> {
        const res = await fdGet(`/competitions/${code}/teams`, fetchFn);
        if (!res.ok) {
            log.error("listLeague failed", { code, status: res.status });
            return failFor(res.status);
        }
        const parsed = teamsApiSchema.safeParse(res.json);
        if (!parsed.success) {
            log.error("listLeague bad payload", { code, issues: parsed.error.issues.length });
            return failFor(0);
        }
        const clubs = parsed.data.teams
            .map((t): ClubSummary => ({ ...t, shortName: t.shortName ?? t.name, league: code }))
            .sort(byName);
        return { success: true, data: clubs };
    },

    async getClub(id: number, fetchFn: typeof fetch): Promise<ServiceRes<ClubDetail>> {
        const res = await fdGet(`/teams/${id}`, fetchFn);
        if (!res.ok) {
            log.error("getClub failed", { id, status: res.status });
            return failFor(res.status);
        }
        const parsed = clubDetailApiSchema.safeParse(res.json);
        if (!parsed.success) {
            log.error("getClub bad payload", { id, issues: parsed.error.issues.length });
            return failFor(0);
        }
        const { runningCompetitions, coach, squad, ...rest } = parsed.data;
        const codes = (runningCompetitions ?? []).map((c) => c.code);
        // PL wins if a club somehow runs both.
        const league: LeagueCode | null = codes.includes("PL") ? "PL" : codes.includes("ELC") ? "ELC" : null;
        if (!league) return failFor(404);
        return {
            success: true,
            data: {
                ...rest,
                shortName: rest.shortName ?? rest.name,
                league,
                coach: coach?.name ? { name: coach.name, nationality: coach.nationality } : null,
                squad: squad ?? [],
            },
        };
    },
};
