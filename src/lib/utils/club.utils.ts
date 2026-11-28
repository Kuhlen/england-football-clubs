import type { ClubSummary, PositionGroup } from "../types/club.types";

export const POSITION_LABEL: Record<PositionGroup, string> = {
    goalkeeper: "Goalkeepers",
    defender: "Defenders",
    midfielder: "Midfielders",
    attacker: "Forwards",
    other: "Other",
};

// Shared by the schema (server) and the live filter (client) so both agree.
export function normalizeQuery(v: string | null | undefined): string {
    return String(v ?? "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase()
        .slice(0, 50);
}

export function matchesQuery(club: ClubSummary, q: string): boolean {
    if (!q) return true;
    return [club.name, club.shortName, club.tla ?? ""].some((v) => v.toLowerCase().includes(q));
}

export function positionGroup(position: string | null): PositionGroup {
    if (!position) return "other";
    if (position === "Goalkeeper") return "goalkeeper";
    if (position.includes("Back") || position.includes("Defence")) return "defender";
    if (position.includes("Midfield")) return "midfielder";
    if (["Offence", "Forward", "Winger", "Striker"].some((p) => position.includes(p))) return "attacker";
    return "other";
}
