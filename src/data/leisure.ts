/**
 * Copy for the resort's leisure areas: the kitchen, bar, lounge, games, entertainment and the garden.
 *
 * The games list mirrors the five games the owner has confirmed as available
 * (Gents Games & Entertainment, docs/PHASE_0_DISCOVERY.md §3), plus lawn
 * badminton, which the owner's November 2026 footage shows on the garden. Keep the same
 * rules here: no table or equipment counts, and no prices, which stay
 * enquiry-only until the owner confirms them.
 */

export type LeisureArea = {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  /** Tailwind object-position class for the crop. */
  imagePosition: string;
  cta: { label: string; href: string };
};

export const leisureAreas: LeisureArea[] = [
  {
    id: "food",
    number: "01",
    eyebrow: "Food & Dining",
    title: "The Kitchen",
    description:
      "Breakfast through to dinner: Kenyan classics, dishes from the grill and the sea, light plates and something sweet to finish.",
    image: "/images/menu/grill.jpg",
    imageAlt: "Steaks cooking over an open flame grill",
    imagePosition: "object-[70%_60%]",
    cta: { label: "See the kitchen", href: "/resort#kitchen" },
  },
  {
    id: "bar",
    number: "02",
    eyebrow: "Bar & Drinks",
    title: "The Bar",
    description:
      "Mocktails, classic cocktails, beer, spirits and wine by the glass or bottle, with offers at the bar through the week.",
    image: "/images/resort/bar-counter-wide.webp",
    imageAlt: "The bar: the counter in front of the back bar, spirits, beers and soft drinks on shelves lit in blue above rows of glasses",
    imagePosition: "object-[70%_center]",
    cta: { label: "See the bar", href: "/resort#bar" },
  },
  {
    id: "lounge",
    number: "03",
    eyebrow: "Lounge",
    title: "The Lounge",
    description:
      "Low light, deep seating and an unhurried pace: gold-trimmed chairs, soft sofas and the pool table at the centre of the room.",
    image: "/images/venue/throne-chairs-lounge-decanter.webp",
    imageAlt: "The lounge: gold-trimmed throne chairs, a grey sofa and a whisky decanter set on the coffee table",
    imagePosition: "object-[center_62%]",
    cta: { label: "See the lounge", href: "/resort#lounge" },
  },
  {
    id: "games",
    number: "04",
    eyebrow: "Games & Activities",
    title: "The Games Room",
    description:
      "Pool, chess, cards, table tennis, darts and badminton on the lawn. Settle in for a quiet game or a friendly rivalry.",
    image: "/images/venue/pool-table-lounge.webp",
    imageAlt: "The pool table in the lounge, with high-backed chairs and sofas behind it",
    imagePosition: "object-[center_60%]",
    cta: { label: "Explore games", href: "/games" },
  },
  {
    id: "entertainment",
    number: "05",
    eyebrow: "Games & Entertainment",
    title: "Entertainment",
    description:
      "Game nights, friendly rivalries and what's coming next, from The Gents Games & Entertainment, our games and entertainment side.",
    image: "/images/games/games-spread.webp",
    imageAlt: "Playing cards, dominoes, dice and chess pieces on a wooden table",
    imagePosition: "object-[center_70%]",
    cta: { label: "View more", href: "/entertainment" },
  },
  {
    id: "garden",
    number: "06",
    eyebrow: "Garden & Veranda",
    title: "The Garden",
    description:
      "A green lawn under tall trees, tables in the shade, a barrel bar and the grill. Eat outside, or settle on the veranda as the evening comes in.",
    image: "/images/grounds/garden-dining-umbrella-wide.webp",
    imageAlt: "Tables under umbrellas on the garden lawn, shaded by tall trees",
    imagePosition: "object-center",
    cta: { label: "See the grounds", href: "/gallery" },
  },
];

export type Game = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  players: string;
  duration: string;
  equipment: string;
  image: string;
  imageAlt: string;
  imagePosition: string;
};

export const games: Game[] = [
  {
    id: "pool",
    name: "Pool",
    tagline: "Precision meets competition at the table.",
    description:
      "Line up your shot and challenge a friend. Whether you're learning the basics or refining your technique, pool rewards concentration, positioning and tactical thinking.",
    players: "2, or teams in doubles",
    duration: "30–60 minutes a game",
    equipment: "Cues and balls provided",
    image: "/images/venue/pool-table-throne-chairs.webp",
    imageAlt: "The pool table racked with two cues, in front of the gold throne chairs",
    imagePosition: "object-[center_60%]",
  },
  {
    id: "chess",
    name: "Chess",
    tagline: "Think ahead, outplay your opponent.",
    description:
      "A two-player game of planning and anticipation, as relaxed or as serious as you make it. New to chess? Our team can walk you through how the pieces move.",
    players: "2",
    duration: "15–45 minutes for a casual game",
    equipment: "Boards and sets provided",
    image: "/images/venue/chess-board.webp",
    imageAlt: "A chess set laid out for a new game on a round lounge table",
    imagePosition: "object-center",
  },
  {
    id: "cards",
    name: "Cards",
    tagline: "Casual, social and group-friendly.",
    description:
      "A relaxed way to spend time together between other activities. Ask our team which card games are available during your visit.",
    players: "2 or more",
    duration: "Varies by game",
    equipment: "Standard decks provided",
    image: "/images/games/games-spread.webp",
    imageAlt: "Playing cards, dominoes and chess pieces on a wooden table",
    imagePosition: "object-[center_85%]",
  },
  {
    id: "table-tennis",
    name: "Table Tennis",
    tagline: "Fast reflexes, head-to-head rallies.",
    description:
      "Fast-paced and competitive, for singles or doubles. Knock the ball around casually or play a serious rally.",
    players: "2 for singles, 4 for doubles",
    duration: "10–20 minutes a game",
    equipment: "Paddles and balls provided",
    image: "/images/games/table-tennis-clean.webp",
    imageAlt: "A table tennis table with paddles and a ball",
    imagePosition: "object-center",
  },
  {
    id: "darts",
    name: "Darts",
    tagline: "Steady aim, friendly rivalry.",
    description:
      "A classic game of precision and focus: easy to pick up, satisfying to master. Good for a casual round or a running rivalry.",
    players: "2 or more",
    duration: "10–15 minutes a game",
    equipment: "Darts provided",
    image: "/images/games/darts-board-venue.webp",
    imageAlt: "The dartboard on the stone wall by the garden, with two darts in it",
    imagePosition: "object-center",
  },
  {
    id: "badminton",
    name: "Badminton",
    tagline: "Rallies on the lawn, out in the open air.",
    description:
      "Grab a racket and take it outside. A relaxed knock-up on the garden lawn under the trees, or a proper rally if you're competitive. Best in daylight and dry weather.",
    players: "2 for singles, 4 for doubles",
    duration: "15–30 minutes a game",
    equipment: "Rackets and shuttlecocks provided",
    image: "/images/games/badminton-lawn.webp",
    imageAlt: "Two guests playing badminton on the garden lawn, with the veranda behind",
    imagePosition: "object-center",
  },
];

export type ComingSoonGroup = {
  id: string;
  title: string;
  note?: string;
  games: { name: string; description: string }[];
};

/**
 * Proposed games that are not yet confirmed at the venue (the Gents project's
 * draft, unverified records). Listed as "coming soon" only: describe the game,
 * never what is on site. Move a game into `games` above once the owner
 * confirms it and the venue facts (players, duration, equipment) are known.
 */
export const comingSoonGames: ComingSoonGroup[] = [
  {
    id: "table-games",
    title: "Table Games",
    games: [
      { name: "Snooker", description: "Long tables, small pockets, patient break-building." },
      { name: "Foosball", description: "Spin the rods and score: table football, head to head." },
      { name: "Air Hockey", description: "A puck on a cushion of air, and very little time to react." },
    ],
  },
  {
    id: "board-games",
    title: "Board Games",
    games: [
      { name: "Draughts", description: "Diagonal moves, forced captures, kings in the back row." },
      { name: "Backgammon", description: "Dice, tactics and a race to bear off first." },
      { name: "Scrabble", description: "Build words and chase the premium squares." },
      { name: "Ludo", description: "Race your pieces home and send rivals back to start." },
      { name: "Monopoly", description: "Buy, trade and build your way around the board." },
    ],
  },
  {
    id: "social-games",
    title: "Cards & Social Games",
    games: [
      { name: "UNO", description: "Match colours or numbers and be first to empty your hand." },
      { name: "Dominoes", description: "Match the ends, block the table, play out your tiles." },
      { name: "Jenga", description: "Pull a block, stack it on top, and hope the tower holds." },
      { name: "Connect Four", description: "Line up four discs before your opponent does." },
    ],
  },
  {
    id: "outdoor-leisure",
    title: "Outdoor & Leisure",
    games: [
      { name: "Mini Golf", description: "A short putting course with ramps, bends and a few tricky holes." },
      { name: "Swimming Pool", description: "A pool to swim, cool off and relax beside." },
    ],
  },
  {
    id: "live-entertainment",
    title: "Live Entertainment",
    games: [
      { name: "Live Band & Salsa Dancers", description: "A live band on stage with salsa dancers leading the floor." },
    ],
  },
  {
    id: "casino-style",
    title: "Casino-Style Games",
    note: "For fun only: play chips with no cash value, no wagering and no prizes.",
    games: [
      { name: "Roulette", description: "Call your numbers and watch the wheel." },
      { name: "Blackjack", description: "Beat the dealer to 21 without going over." },
      { name: "Poker (Texas Hold'em)", description: "Two cards each, five on the table, and a lot of reading the room." },
    ],
  },
];
