"use client";

import Link from "next/link";
import { ArrowUpRight, Expand } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { PosterView } from "@/components/layout/PosterPopup";
import type { PosterDetails } from "@/lib/posters";
import { WEEK_ORDER, describeWeekdays, nairobiWeekday, weekdayName } from "@/lib/poster-time";

const nairobiDate = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Nairobi", day: "numeric", month: "short" });

function CtaLink({ href, children }: { href: string; children: React.ReactNode }) {
  const className =
    "inline-flex min-h-10 items-center gap-2 rounded-full bg-(--accent) px-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0b0b0a] transition-colors hover:bg-(--accent-light)";
  return href.startsWith("/") ? (
    <Link href={href} className={className}>{children}</Link>
  ) : (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

/**
 * The offers that run at the resort: the weekly ones laid out on the week (with
 * today marked), then every running offer as its poster. Posters are managed at
 * /admin/posters; the weekly ones also take turns in the site pop-up.
 *
 * "Today" is worked out in the browser: the page is cached for an hour, and
 * the day can change in that time.
 */
export default function WeeklyOffers({ posters }: { posters: PosterDetails[] }) {
  const [today, setToday] = useState<number | null>(null);
  const [open, setOpen] = useState<PosterDetails | null>(null);
  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const update = () => setToday(nairobiWeekday());
    update();
    // Past midnight the strip moves on by itself.
    const timer = window.setInterval(update, 60 * 1000);
    return () => window.clearInterval(timer);
  }, []);

  const weekly = posters.filter((poster) => poster.weekdays.length > 0);

  return (
    <>
      {weekly.length > 0 && (
        <ol className="mt-6 grid grid-cols-7 overflow-hidden rounded-2xl border border-white/10 sm:mt-8" aria-label="Offers through the week">
          {WEEK_ORDER.map((day) => {
            const offers = weekly.filter((poster) => poster.weekdays.includes(day));
            const isToday = day === today;
            return (
              <li
                key={day}
                aria-current={isToday ? "date" : undefined}
                className={`flex min-h-16 flex-col items-center gap-2 border-l border-white/10 px-1 py-3 first:border-l-0 sm:min-h-28 sm:items-stretch sm:gap-1.5 sm:p-3 ${
                  isToday ? "bg-(--accent)/12" : ""
                }`}
              >
                <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${isToday ? "text-(--accent)" : "text-white/45"}`}>
                  <span className="sm:hidden">{weekdayName(day, "short").slice(0, 2)}</span>
                  <span className="hidden sm:inline">{weekdayName(day, "short")}</span>
                  {isToday && <span className="ml-1 hidden lg:inline">· Today</span>}
                </p>
                {/* Phones: a dot per offer (gold for an offer of that day, faint for every-day ones). */}
                <span className="flex flex-wrap gap-1 sm:hidden" aria-hidden="true">
                  {offers.map((poster) => (
                    <span
                      key={poster.id}
                      className={`h-2 w-2 rounded-full ${poster.weekdays.length < 7 ? "bg-(--accent)" : "bg-white/25"}`}
                    />
                  ))}
                </span>
                {offers.map((poster) => (
                  <button
                    key={poster.id}
                    type="button"
                    onClick={() => setOpen(poster)}
                    title={poster.title}
                    className={`hidden rounded-md px-1.5 py-1 text-left text-xs leading-tight transition-colors sm:block ${
                      poster.weekdays.length < 7
                        ? "bg-(--accent) font-semibold text-[#0b0b0a] hover:bg-(--accent-light)"
                        : "bg-white/8 text-white/70 hover:bg-white/15"
                    }`}
                  >
                    <span className="line-clamp-2 [overflow-wrap:anywhere]">{shortTitle(poster.title)}</span>
                  </button>
                ))}
              </li>
            );
          })}
        </ol>
      )}

      <ul className="-mx-5 mt-4 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-5 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-3">
        {posters.map((poster) => {
          const onToday = today !== null && poster.weekdays.includes(today);
          return (
            <li key={poster.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/3">
                <button
                  type="button"
                  onClick={() => setOpen(poster)}
                  className="group relative block aspect-4/5 overflow-hidden bg-white/5"
                  aria-label={`${poster.title}: view the poster`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- poster from /public or Blob, as the admin stored it */}
                  <img
                    src={poster.imageUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur-sm transition-colors group-hover:bg-(--accent) group-hover:text-[#0b0b0a]">
                    <Expand size={14} strokeWidth={1.6} aria-hidden="true" />
                  </span>
                </button>

                <div className="flex flex-1 flex-col gap-2 p-4">
                  <p className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-(--accent)">
                    {onToday && <span className="rounded-full bg-(--accent) px-2 py-0.5 text-[#0b0b0a]">On today</span>}
                    {poster.weekdays.length > 0
                      ? describeWeekdays(poster.weekdays)
                      : poster.endsAt
                        ? `Until ${nairobiDate.format(new Date(poster.endsAt))}`
                        : "Running now"}
                  </p>
                  <h3 className="text-lg font-light leading-snug tracking-[-0.02em]">{poster.title}</h3>
                  {poster.summary && <p className="text-[13px] leading-5 text-white/60">{poster.summary}</p>}
                  {poster.terms && <p className="text-[11px] italic text-white/40">{poster.terms}</p>}
                  <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-2">
                    {poster.ctaUrl && poster.ctaLabel && <CtaLink href={poster.ctaUrl}>{poster.ctaLabel}</CtaLink>}
                    <Link
                      href={poster.detailsUrl}
                      className="group inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60 hover:text-white"
                    >
                      Details
                      <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      {open && (
        <PosterView poster={{ title: open.title, imageUrl: open.imageUrl, autoCloseSeconds: 0, detailsUrl: null }} onClose={close} />
      )}
    </>
  );
}

/** "Mocktail Night, every Thursday" → "Mocktail Night"; "Mad Mondays: 25% off" → "Mad Mondays". */
function shortTitle(title: string): string {
  return title.split(/[,:–—]/)[0].trim();
}
