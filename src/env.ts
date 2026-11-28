import { building } from "$app/env";
import { defineEnvVars } from "@sveltejs/kit/env";
import { z } from "zod";

const token = z.string({ error: "FOOTBALL_DATA_TOKEN missing" }).min(1, { error: "FOOTBALL_DATA_TOKEN missing" });

// Build has no secrets; required only when the server starts.
export const variables = defineEnvVars({
    FOOTBALL_DATA_TOKEN: {
        schema: building ? z.string().optional() : token,
        description: "football-data.org API token",
    },
    FOOTBALL_DATA_URL: {
        schema: z.url().default("https://api.football-data.org/v4"),
        description: "football-data.org base URL",
    },
});
