import { comingSoonGames, games } from "@/data/leisure";

/**
 * The entertainment page (/entertainment): a short version of The Gents Games &
 * Entertainment website (gentsSite in lib/site-config), with links there for
 * the full detail.
 *
 * The categories follow that site's own groups. Whether something is "on now"
 * comes from this site's records in data/leisure.ts, not from the Gents site:
 * a game is on now only if it is in `games` (owner-confirmed at the resort);
 * anything in `comingSoonGames` is shown as coming soon. That keeps the two
 * pages on this site from contradicting each other.
 */

export type CategoryStatus = "on-now" | "some-on-now" | "coming-soon";

export interface EntertainmentCategory {
  id: string;
  title: string;
  blurb: string;
  /** Owner-confirmed, playable at the resort today. */
  available: string[];
  /** Planned; not available yet. */
  comingSoon: string[];
  note?: string;
}

const confirmed = (...ids: string[]) =>
  ids.map((id) => {
    const game = games.find((candidate) => candidate.id === id);
    if (!game) throw new Error(`Unknown game "${id}" in data/entertainment.ts`);
    return game.name;
  });

const planned = (groupId: string, names?: string[]) => {
  const group = comingSoonGames.find((candidate) => candidate.id === groupId);
  if (!group) throw new Error(`Unknown coming-soon group "${groupId}" in data/entertainment.ts`);
  return group.games.map((game) => game.name).filter((name) => !names || names.includes(name));
};

export const entertainmentCategories: EntertainmentCategory[] = [
  {
    id: "cue-sports",
    title: "Cue Sports",
    blurb: "Rack them up at the pool table in the lounge.",
    available: confirmed("pool"),
    comingSoon: planned("table-games", ["Snooker"]),
  },
  {
    id: "strategy",
    title: "Strategy & Board Games",
    blurb: "Chess and cards for a quiet game or a long rivalry.",
    available: confirmed("chess", "cards"),
    comingSoon: planned("board-games"),
  },
  {
    id: "table-indoor",
    title: "Table & Indoor Sports",
    blurb: "Quick reflexes at the table, steady aim at the board.",
    available: confirmed("table-tennis", "darts"),
    comingSoon: planned("table-games", ["Foosball", "Air Hockey"]),
  },
  {
    id: "outdoor",
    title: "Outdoor & Leisure",
    blurb: "Rallies on the garden lawn under the trees.",
    available: confirmed("badminton"),
    comingSoon: planned("outdoor-leisure"),
  },
  {
    id: "live",
    title: "Live Entertainment",
    blurb: "Live music and dancing are on the way.",
    available: [],
    comingSoon: planned("live-entertainment"),
  },
  {
    id: "casino-style",
    title: "Casino-Style Games",
    blurb: "Classic table games, played for fun only.",
    available: [],
    comingSoon: planned("casino-style"),
    note: comingSoonGames.find((group) => group.id === "casino-style")?.note,
  },
];

export function categoryStatus(category: EntertainmentCategory): CategoryStatus {
  if (category.available.length === 0) return "coming-soon";
  return category.comingSoon.length > 0 ? "some-on-now" : "on-now";
}

/** Clips filmed at the resort (public/videos), shown in the "see it in play" strip. */
export const entertainmentClips = [
  { name: "resort-lounge-pool", title: "Pool in the lounge", label: "Guests playing pool in the lounge, gold throne chairs and sofas behind the table." },
  { name: "games-darts-throw-1", title: "Darts", label: "A player throwing darts at the board on the wall." },
  { name: "games-badminton-rally-2", title: "Badminton on the lawn", label: "A badminton rally on the garden lawn, guests watching from the veranda.", landscape: true },
] as const;
