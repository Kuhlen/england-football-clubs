import { building } from "$app/env";
import { FOOTBALL_DATA_TOKEN, FOOTBALL_DATA_URL } from "$app/env/private";

// Build and prerender have no secrets; at runtime a missing token still fails at boot.
if (!FOOTBALL_DATA_TOKEN && !building) {
    throw new Error("FOOTBALL_DATA_TOKEN missing");
}

export const config = { FOOTBALL_DATA_TOKEN: FOOTBALL_DATA_TOKEN ?? "", FOOTBALL_DATA_URL };
