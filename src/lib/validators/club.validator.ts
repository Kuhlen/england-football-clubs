import { z } from "zod";
import { normalizeQuery } from "../utils/club.utils";

export const homeQuerySchema = z.object({
    league: z.enum(["pl", "elc"]).catch("pl"),
    q: z.string().transform(normalizeQuery).catch(""),
});

export const clubTabSchema = z.enum(["profile", "squad"]).catch("profile");

export const clubIdSchema = z.coerce.number().int().positive();

// API omits or nulls fields on lower tiers; normalise to null, never undefined.
const nullableStr = z
    .string()
    .nullish()
    .transform((v) => (v ? v : null));
const nullableNum = z
    .number()
    .nullish()
    .transform((v) => v ?? null);

export const clubSummaryApiSchema = z.object({
    id: z.number(),
    name: z.string(),
    shortName: z.string().nullish(),
    tla: nullableStr,
    crest: nullableStr,
    founded: nullableNum,
    venue: nullableStr,
});

export const teamsApiSchema = z.object({ teams: z.array(clubSummaryApiSchema) });

export const playerApiSchema = z.object({
    id: z.number(),
    name: z.string(),
    position: nullableStr,
    nationality: nullableStr,
    shirtNumber: nullableNum,
});

export const clubDetailApiSchema = clubSummaryApiSchema.extend({
    clubColors: nullableStr,
    website: nullableStr,
    address: nullableStr,
    runningCompetitions: z.array(z.object({ code: z.string() })).nullish(),
    coach: z.object({ name: z.string().nullish(), nationality: nullableStr }).nullish(),
    squad: z.array(playerApiSchema).nullish(),
});
