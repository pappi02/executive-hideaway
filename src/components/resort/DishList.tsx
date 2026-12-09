import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatPrice, menuHref, type PickedSection } from "@/lib/resort-menu";

/**
 * A few lines of the live menu, set like the printed one: name, a dotted
 * leader, the price; the description underneath. Ends with a link that opens
 * the book at the chapter.
 */
export default function DishList({
  picked,
  tone = "light",
  heading,
}: {
  picked: PickedSection;
  tone?: "light" | "dark";
  /** Shown above the list; defaults to the section's own title. */
  heading?: string;
}) {
  const dark = tone === "dark";
  const muted = dark ? "text-white/50" : "text-black/50";
  const rule = dark ? "border-white/10" : "border-black/10";
  const leader = dark ? "border-white/20" : "border-black/20";
  const accent = dark ? "text-(--accent)" : "text-[#80683c]";

  return (
    <div>
      <div className={`flex items-baseline justify-between gap-4 border-b pb-2 ${rule}`}>
        <h3 className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${accent}`}>{heading ?? picked.title}</h3>
        <span className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${muted}`}>KSh</span>
      </div>

      <ul className="mt-1">
        {picked.dishes.map((dish) => {
          const price = formatPrice(dish);
          const signature = dish.tags?.includes("signature");
          return (
            <li key={dish.id} className={`border-b py-2.5 last:border-b-0 ${rule} ${dish.unavailable ? "opacity-45" : ""}`}>
              <p className="flex items-baseline gap-2">
                <span className={`text-[15px] tracking-[-0.01em] ${dish.unavailable ? "line-through" : ""}`}>
                  {dish.name}
                  {signature && (
                    <span className={`ml-1.5 align-[1px] text-[9px] ${accent}`} title="House signature" aria-label="House signature">
                      ◆
                    </span>
                  )}
                </span>
                {price && <span className={`min-w-4 flex-1 translate-y-[-3px] border-b border-dotted ${leader}`} aria-hidden="true" />}
                {price && <span className="shrink-0 text-sm tabular-nums">{dish.unavailable ? "—" : price}</span>}
              </p>
              {dish.unavailable ? (
                <p className={`mt-0.5 text-[13px] italic ${muted}`}>Off the menu today</p>
              ) : (
                dish.description && <p className={`mt-0.5 text-[13px] leading-5 ${muted}`}>{dish.description}</p>
              )}
            </li>
          );
        })}
      </ul>

      <Link
        href={menuHref(picked.chapter.id)}
        className={`group mt-3 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] ${dark ? "text-white" : "text-[#0b0b0a]"}`}
      >
        {picked.more > 0 ? `${picked.more} more in ${picked.chapter.title}` : `Open ${picked.chapter.title}`}
        <ArrowUpRight
          size={14}
          strokeWidth={1.6}
          aria-hidden="true"
          className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      </Link>
    </div>
  );
}
