import type { Chapter, Dish } from "@/app/menu/types/menu";
import type { MenuPick } from "@/data/resort";

export interface PickedSection {
  chapter: Chapter;
  title: string;
  note?: string;
  /** The dishes to show: available ones first, up to the pick's limit. */
  dishes: Dish[];
  /** How many more the section has in the full menu. */
  more: number;
}

/**
 * The part of the live menu a resort-page block features, or null when the
 * chapter or section is no longer published (the block then shows no list).
 */
export function pickSection(chapters: readonly Chapter[], pick: MenuPick): PickedSection | null {
  const chapter = chapters.find((candidate) => candidate.id === pick.chapterId);
  const section = chapter?.sections.find((candidate) => candidate.id === pick.sectionId);
  if (!chapter || !section || section.dishes.length === 0) return null;

  // Something a guest can order today is worth more of the space than a struck-through line.
  const ordered = [...section.dishes.filter((dish) => !dish.unavailable), ...section.dishes.filter((dish) => dish.unavailable)];
  const dishes = ordered.slice(0, pick.limit);
  return { chapter, title: section.title, note: section.note, dishes, more: section.dishes.length - dishes.length };
}

/** "1,200", as the printed menu writes prices (in KSh). */
export function formatPrice(dish: Pick<Dish, "price" | "priceNote">): string | null {
  if (dish.priceNote) return dish.priceNote;
  return dish.price === undefined ? null : dish.price.toLocaleString("en-KE");
}

/** The book opened at a chapter (see BookViewer's deep links). */
export function menuHref(chapterId: string): string {
  return `/menu#${encodeURIComponent(chapterId)}`;
}
