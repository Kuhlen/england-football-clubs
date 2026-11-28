import { config } from "../../shared/env";

export type FdResult = { ok: true; json: unknown } | { ok: false; status: number };

// status 0 = network failure / unparseable body.
export async function fdGet(path: string, fetchFn: typeof fetch): Promise<FdResult> {
    const base = config.FOOTBALL_DATA_URL.replace(/\/+$/, "");
    try {
        const res = await fetchFn(`${base}/${path.replace(/^\/+/, "")}`, {
            headers: { "X-Auth-Token": config.FOOTBALL_DATA_TOKEN },
            // A hang becomes status 0 (UPSTREAM) instead of a platform 504.
            signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return { ok: false, status: res.status };
        return { ok: true, json: (await res.json()) as unknown };
    } catch {
        return { ok: false, status: 0 };
    }
}
