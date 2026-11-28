import { browser } from "$app/env";
import type { ClubDetail, FavoriteSnapshot } from "../types/club.types";

const KEY = "favorites.v3";
const LEGACY_KEY = "favoriteTeams";

// Browser-only state: never read in SSR, so a module singleton cannot leak between users.
let list = $state.raw<FavoriteSnapshot[]>([]);
let ready = false;

function isSnapshot(v: unknown): v is FavoriteSnapshot {
    if (typeof v !== "object" || v === null) return false;
    const { club, savedAt } = v as Partial<FavoriteSnapshot>;
    return (
        typeof savedAt === "string" &&
        typeof club?.id === "number" &&
        typeof club.name === "string" &&
        Array.isArray(club.squad)
    );
}

function read(): FavoriteSnapshot[] {
    try {
        const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
        return Array.isArray(parsed) ? parsed.filter(isSnapshot) : [];
    } catch {
        return [];
    }
}

function now(): string {
    return new Date().toISOString();
}

function write(): void {
    try {
        localStorage.setItem(KEY, JSON.stringify(list));
    } catch {
        // Storage full or blocked: list stays in memory for this visit.
    }
}

export const favorites: {
    readonly list: FavoriteSnapshot[];
    init(): void;
    has(id: number): boolean;
    get(id: number): FavoriteSnapshot | undefined;
    toggle(club: ClubDetail): void;
} = {
    get list(): FavoriteSnapshot[] {
        return list;
    },
    // Call after mount on SSR pages (hydration match); at component init on ssr=false pages.
    init(): void {
        if (!browser || ready) return;
        ready = true;
        list = read();
        try {
            localStorage.removeItem(LEGACY_KEY);
        } catch {
            // Ignore: legacy key is harmless.
        }
    },
    has(id: number): boolean {
        return list.some((f) => f.club.id === id);
    },
    get(id: number): FavoriteSnapshot | undefined {
        return list.find((f) => f.club.id === id);
    },
    toggle(club: ClubDetail): void {
        if (!browser) return;
        favorites.init();
        list = favorites.has(club.id) ? list.filter((f) => f.club.id !== club.id) : [{ club, savedAt: now() }, ...list];
        write();
    },
};
