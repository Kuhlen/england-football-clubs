export type LeagueCode = "PL" | "ELC";
export type PositionGroup = "goalkeeper" | "defender" | "midfielder" | "attacker" | "other";

export interface ClubSummary {
    id: number;
    name: string;
    shortName: string;
    tla: string | null;
    crest: string | null;
    founded: number | null;
    venue: string | null;
    league: LeagueCode;
}

export interface Player {
    id: number;
    name: string;
    position: string | null;
    nationality: string | null;
    shirtNumber: number | null;
}

export interface Coach {
    name: string;
    nationality: string | null;
}

export interface ClubDetail extends ClubSummary {
    clubColors: string | null;
    website: string | null;
    address: string | null;
    coach: Coach | null;
    squad: Player[];
}

export interface FavoriteSnapshot {
    club: ClubDetail;
    /** ISO timestamp */
    savedAt: string;
}
