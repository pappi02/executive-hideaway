import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  CircleDot,
  Crown,
  ExternalLink,
  MessageCircle,
  Music,
  Spade,
  Target,
  Trees,
  type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LoopVideo from "@/components/home/LoopVideo";
import { categoryStatus, entertainmentCategories, entertainmentClips, type CategoryStatus } from "@/data/entertainment";
import { games } from "@/data/leisure";
import { buildMetadata } from "@/lib/seo";
import { businessContact, gentsSite } from "@/lib/site-config";

export const metadata: Metadata = buildMetadata({
  title: "Entertainment",
  description:
    "Games and entertainment at Executive Hideaway in Kileleshwa, Nairobi: pool, chess, cards, table tennis, darts and lawn badminton, with more on the way from The Gents Games & Entertainment.",
  path: "/entertainment",
  image: "/images/games/games-spread.webp",
});

const ICONS: Record<string, LucideIcon> = {
  "cue-sports": CircleDot,
  strategy: Crown,
  "table-indoor": Target,
  outdoor: Trees,
  live: Music,
  "casino-style": Spade,
};

const STATUS: Record<CategoryStatus, { label: string; className: string }> = {
  "on-now": { label: "On now", className: "bg-[#80683c] text-white" },
  "some-on-now": { label: "On now · more coming", className: "bg-[#80683c] text-white" },
  "coming-soon": { label: "Coming soon", className: "border border-black/15 text-black/55" },
};

const eyebrowLight = "flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#80683c]";
const eyebrowDark = "flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-(--accent)";
const headingClass = "mt-3 text-3xl font-light leading-[1.05] tracking-[-0.035em] sm:text-4xl lg:text-[2.75rem]";

function GentsLink({ href, children, variant = "solid" }: { href: string; children: React.ReactNode; variant?: "solid" | "outline" }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
        variant === "solid"
          ? "bg-(--accent) text-[#0b0b0a] hover:bg-(--accent-light)"
          : "border border-white/20 text-white hover:bg-white hover:text-[#0b0b0a]"
      }`}
    >
      {children}
      <ExternalLink size={14} strokeWidth={1.6} aria-hidden="true" />
    </a>
  );
}

export default function EntertainmentPage() {
  return (
    <>
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative min-h-[46svh] overflow-hidden bg-[#0b0b0a] text-white">
          <Image
            src="/images/games/games-spread.webp"
            alt="Playing cards, dominoes, dice and chess pieces on a wooden table"
            fill
            priority
            sizes="100vw"
            className="object-cover object-[center_70%]"
          />
          <div className="absolute inset-0 bg-black/55" />
          <div className="absolute inset-0 bg-linear-to-b from-black/70 via-black/20 to-[#0b0b0a]" />

          <div className="relative z-5 flex min-h-[46svh] flex-col justify-end px-5 pb-8 pt-24 sm:px-8 sm:pb-12 lg:px-10 lg:pb-14">
            <div className="mx-auto w-full max-w-7xl">
              <p className={eyebrowDark}>
                <span className="h-px w-7 bg-(--accent)" />
                {gentsSite.name}
              </p>
              <h1 className="mt-4 max-w-5xl text-[clamp(2.25rem,9vw,4.5rem)] font-light leading-[0.92] tracking-[-0.045em]">
                Entertainment.
                <span className="mt-1 block text-[0.6em] leading-[1.05] tracking-[-0.035em] text-white/40">Your game. Your people.</span>
              </h1>

              <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                <p className="max-w-lg text-sm leading-7 text-white/70">
                  Our games and entertainment side has its own website, with every game, the venue and upcoming events. Here is the
                  short version: what you can play today, and what is on the way.
                </p>
                <div className="flex flex-wrap gap-3">
                  <GentsLink href={gentsSite.url}>Visit The Gents</GentsLink>
                  <Link
                    href="#on-now"
                    className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-white/20 px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0b0b0a]"
                  >
                    Play today
                    <ArrowDownRight size={15} strokeWidth={1.5} aria-hidden="true" className="transition-transform group-hover:translate-y-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Play today */}
        <section id="on-now" aria-labelledby="on-now-title" className="scroll-mt-20 bg-[#f3efe6] px-5 py-10 text-[#0b0b0a] sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className={eyebrowLight}>
                  <span className="h-px w-8 bg-[#80683c]" />
                  On now at the resort
                </p>
                <h2 id="on-now-title" className={headingClass}>
                  Play today. <span className="text-black/35">Equipment provided.</span>
                </h2>
              </div>
              <Link href="/games" className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]">
                Players, game times & details
                <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>

            <ul className="-mx-5 mt-6 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:mt-8 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
              {games.map((game) => (
                <li key={game.id} className="w-[44%] shrink-0 snap-start sm:w-auto">
                  <Link href={`/games#${game.id}`} className="group block">
                    <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-[#d7d1c4]">
                      <Image
                        src={game.image}
                        alt={game.imageAlt}
                        fill
                        sizes="(max-width: 640px) 44vw, (max-width: 1024px) 33vw, 16vw"
                        className={`object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] ${game.imagePosition}`}
                      />
                    </div>
                    <p className="mt-2 text-[15px] tracking-[-0.01em]">{game.name}</p>
                    <p className="text-[12px] leading-5 text-black/50">{game.players}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* What The Gents covers */}
        <section aria-labelledby="categories-title" className="border-t border-black/10 bg-[#f3efe6] px-5 py-10 text-[#0b0b0a] sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-7xl">
            <p className={eyebrowLight}>
              <span className="h-px w-8 bg-[#80683c]" />
              At a glance
            </p>
            <h2 id="categories-title" className={headingClass}>
              Find your kind <span className="text-black/35">of competition.</span>
            </h2>

            <ul className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              {entertainmentCategories.map((category) => {
                const Icon = ICONS[category.id] ?? CircleDot;
                const status = STATUS[categoryStatus(category)];
                return (
                  <li key={category.id} className="flex flex-col gap-3 rounded-2xl border border-black/10 bg-white/60 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#80683c]/30 text-[#80683c]">
                        <Icon size={17} strokeWidth={1.5} aria-hidden="true" />
                      </span>
                      <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${status.className}`}>{status.label}</span>
                    </div>
                    <div>
                      <h3 className="text-lg font-light tracking-[-0.02em]">{category.title}</h3>
                      <p className="mt-1 text-[13px] leading-5 text-black/55">{category.blurb}</p>
                    </div>
                    <ul className="mt-auto flex flex-wrap gap-1.5" aria-label={`${category.title}: games`}>
                      {category.available.map((name) => (
                        <li key={name} className="rounded-full bg-[#0b0b0a] px-3 py-1 text-[12px] text-white">
                          {name}
                        </li>
                      ))}
                      {category.comingSoon.map((name) => (
                        <li key={name} className="rounded-full border border-dashed border-black/20 px-3 py-1 text-[12px] text-black/50">
                          {name} <span className="sr-only">(coming soon)</span>
                        </li>
                      ))}
                    </ul>
                    {category.note && <p className="text-[11px] italic leading-5 text-black/45">{category.note}</p>}
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-black/50">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0b0b0a]" aria-hidden="true" /> Available now
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full border border-dashed border-black/40" aria-hidden="true" /> Coming soon: ask our team
              </span>
            </p>
          </div>
        </section>

        {/* In play */}
        <section aria-labelledby="in-play-title" className="bg-[#0b0b0a] px-5 py-10 text-white sm:px-8 sm:py-14 lg:px-10 lg:py-16">
          <div className="mx-auto max-w-7xl">
            <p className={eyebrowDark}>
              <span className="h-px w-7 bg-(--accent)" />
              Filmed at the resort
            </p>
            <h2 id="in-play-title" className={headingClass}>
              See it in play.
            </h2>
            <ul className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:none] sm:mt-8 sm:gap-4">
              {entertainmentClips.map((clip) => (
                <li key={clip.name} className="shrink-0 snap-start">
                  <figure>
                    <LoopVideo
                      src={`/videos/${clip.name}.mp4`}
                      poster={`/videos/${clip.name}-poster.webp`}
                      label={clip.label}
                      className={`block h-[clamp(15rem,52vw,22rem)] rounded-2xl bg-white/5 object-cover ${
                        "landscape" in clip ? "aspect-video max-w-[calc(100vw-2.5rem)]" : "aspect-9/16"
                      }`}
                    />
                    <figcaption className="mt-2 text-[13px] text-white/55">{clip.title}</figcaption>
                  </figure>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* More at The Gents */}
        <section aria-labelledby="gents-title" className="border-t border-white/10 bg-[#11110f] px-5 py-10 text-white sm:px-8 sm:py-14 lg:px-10 lg:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <p className={eyebrowDark}>
                <span className="h-px w-7 bg-(--accent)" />
                For the full story
              </p>
              <h2 id="gents-title" className={headingClass}>
                More at {gentsSite.name}.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-white/60 sm:text-base">
                Every game in detail, a look around the venue, and tournaments and events as they are announced. It is an 18+ venue:
                come solo or bring your group.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:col-span-5 lg:grid-cols-1">
              {[
                { href: gentsSite.gamesUrl, title: "All the games", detail: "Every game, how it's played" },
                { href: gentsSite.eventsUrl, title: "Events & tournaments", detail: "What's coming up" },
                { href: gentsSite.venueUrl, title: "The venue", detail: "Photos and a look around" },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-white/3 px-5 py-4 transition-colors hover:border-(--accent)/50 hover:bg-white/6"
                >
                  <span>
                    <span className="block text-[15px] tracking-[-0.01em]">{link.title}</span>
                    <span className="block text-[12px] text-white/50">{link.detail}</span>
                  </span>
                  <ArrowUpRight size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0 text-(--accent) transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>

          <div className="mx-auto mt-10 flex max-w-7xl flex-col gap-3 border-t border-white/10 pt-8 sm:flex-row sm:flex-wrap sm:items-center">
            <GentsLink href={gentsSite.url}>Visit {gentsSite.name}</GentsLink>
            <a
              href={businessContact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/20 px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0b0b0a]"
            >
              <MessageCircle size={15} strokeWidth={1.6} aria-hidden="true" />
              Ask about a game night
            </a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
