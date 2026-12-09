/**
 * The resort page (/resort): what each section shows and which part of the live
 * menu it features. Dish names and prices are never written here: each block
 * names a chapter and section of the menu (the admin-edited database, see
 * src/app/menu/data/menu.ts for the ids it was seeded with) and the page reads
 * them live. A block whose section has been removed simply shows no list.
 *
 * Photos and clips are the owner's December 2026 media (public/images/resort,
 * public/videos/resort-*), described as they are: no dish is named from a photo
 * unless the photo shows it.
 */

export type ResortMedia =
  | { kind: "image"; src: string; alt: string; /** Tailwind object-position class. */ position?: string }
  | { kind: "video"; name: string; label: string };

/** A part of the live menu: a chapter and one of its sections. */
export interface MenuPick {
  chapterId: string;
  sectionId: string;
  /** How many dishes to list before "the rest is in the menu". */
  limit: number;
}

export interface MenuFeature {
  id: string;
  eyebrow: string;
  title: string;
  blurb: string;
  media: ResortMedia;
  pick: MenuPick;
}

/** Media is portrait throughout: it is how the owner films, and it suits phones. */
export const kitchenFeatures: MenuFeature[] = [
  {
    id: "grill",
    eyebrow: "From the grill",
    title: "Over open flame.",
    blurb: "Cuts seasoned simply and finished over the fire, plated with roast potatoes and garden vegetables.",
    media: {
      kind: "video",
      name: "resort-kitchen-flame-to-plate",
      label: "In the kitchen: a pan flares over the burner, then grilled ribs are plated with roast potatoes, vegetables and sauce.",
    },
    pick: { chapterId: "grill", sectionId: "grill-cuts", limit: 5 },
  },
  {
    id: "small-plates",
    eyebrow: "Small plates",
    title: "Something to share.",
    blurb: "Wings, crisp onion rings and fresh kachumbari: the kind of plate that keeps a table talking.",
    media: {
      kind: "image",
      src: "/images/resort/platter-wings-onion-rings.webp",
      alt: "A sharing platter: glazed chicken wings, onion rings, kachumbari and curls of carrot and cucumber on a black plate",
      position: "object-[center_55%]",
    },
    pick: { chapterId: "to-begin", sectionId: "starters", limit: 5 },
  },
  {
    id: "breakfast",
    eyebrow: "Breakfast",
    title: "The first hour.",
    blurb: "Full plates and lighter starts: eggs your way, the Kenyan breakfast, pancakes, and fresh coffee to go with them.",
    media: {
      kind: "image",
      src: "/images/menu/breakfast.jpg",
      alt: "Eggs Benedict on a white plate: poached eggs, ham and hollandaise with asparagus",
      position: "object-[30%_center]",
    },
    pick: { chapterId: "breakfast", sectionId: "breakfast-plates", limit: 5 },
  },
];

/** The plates strip between the kitchen features: photographed and filmed at the resort. */
export const kitchenPlates: { media: ResortMedia; caption: string }[] = [
  {
    media: {
      kind: "image",
      src: "/images/resort/grill-ribs-vegetables.webp",
      alt: "Grilled ribs with mint, buttered carrots, beans and broccoli, a cucumber fan and a dipping sauce",
      position: "object-[center_70%]",
    },
    caption: "Ribs, garden vegetables",
  },
  {
    media: {
      kind: "video",
      name: "resort-ribs-platter",
      label: "A platter of grilled ribs with cucumber rolls, a green chutney and plantain crisps, turning slowly on the table.",
    },
    caption: "The ribs platter",
  },
  {
    media: {
      kind: "image",
      src: "/images/resort/chicken-skewers-jeera-rice.webp",
      alt: "Chicken skewers with onion and green pepper, a dome of spiced rice, lime and a mint yoghurt dip",
      position: "object-[center_60%]",
    },
    caption: "Chicken skewers, spiced rice",
  },
];

export const barPicks: (MenuPick & { title: string })[] = [
  { title: "Mocktails", chapterId: "bar", sectionId: "mocktails", limit: 4 },
  { title: "Classic cocktails", chapterId: "bar-drinks", sectionId: "classic-cocktails", limit: 6 },
];

/** The resort's own bar, photographed and filmed by the owner (December 2026). */
export const barImages: ResortMedia[] = [
  {
    kind: "image",
    src: "/images/resort/bar-counter.webp",
    alt: "The bar counter in front of the back bar: spirits, beers and soft drinks on shelves lit in blue, with rows of glasses below",
    position: "object-[62%_center]",
  },
  {
    kind: "video",
    name: "resort-bar-counter",
    label: "A slow pan along the back bar: whisky, cognac, rum and tequila on shelves lit in blue, beers and soft drinks above, glassware below.",
  },
];

export const loungeClip: ResortMedia = {
  kind: "video",
  name: "resort-lounge-pool",
  label: "Guests playing pool in the lounge, gold throne chairs and sofas behind the table.",
};

export const shishaPick: MenuPick = { chapterId: "shisha", sectionId: "shisha-packages", limit: 3 };

/** Chapters of the menu that are food, in the order the "more from the kitchen" index lists them. */
export const FOOD_CHAPTERS = ["breakfast", "to-begin", "kenyan", "grill", "sea", "counter", "sides", "desserts"];
