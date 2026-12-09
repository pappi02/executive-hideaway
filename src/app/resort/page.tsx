import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowUpRight,
  BedDouble,
  BookOpen,
  Dices,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  Sofa,
  Sparkles,
  Trees,
  UtensilsCrossed,
  Wine,
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import DishList from "@/components/resort/DishList";
import MediaFrame from "@/components/resort/MediaFrame";
import SectionNav, { type SectionLink } from "@/components/resort/SectionNav";
import WeeklyOffers from "@/components/resort/WeeklyOffers";
import {
  FOOD_CHAPTERS,
  barImages,
  barPicks,
  kitchenFeatures,
  kitchenPlates,
  loungeClip,
  shishaPick,
  type MenuFeature,
} from "@/data/resort";
import type { Chapter } from "@/app/menu/types/menu";
import { getMenuChapters } from "@/lib/menu-data";
import { listLivePosterDetails, type PosterDetails } from "@/lib/posters";
import { WEEK_ORDER } from "@/lib/poster-time";
import { menuHref, pickSection } from "@/lib/resort-menu";
import { buildMetadata } from "@/lib/seo";
import { businessContact } from "@/lib/site-config";

// The menu and the offers are edited in the admin dashboard. Cached and served
// from the CDN, refreshed hourly and straight away when either is saved
// (revalidatePath in the menu and poster actions). No catch: if the database
// can't be reached during a refresh, the last good page keeps being served.
export const revalidate = 3600;

export const metadata: Metadata = buildMetadata({
  title: "The Resort: Kitchen, Bar & Lounge",
  description:
    "Food from the grill, small plates and breakfast, the bar's mocktails and cocktails, weekly offers, the lounge and games room, spa and barber at Executive Hideaway in Kileleshwa, Nairobi.",
  path: "/resort",
  image: "/images/resort/reception-sign.webp",
});

const amenities = [
  { icon: UtensilsCrossed, title: "Kitchen", detail: "Breakfast to dinner", href: "#kitchen" },
  { icon: Wine, title: "Bar", detail: "Mocktails, cocktails, wine", href: "#bar" },
  { icon: Sofa, title: "Lounge", detail: "Deep seats, low light", href: "#lounge" },
  { icon: Dices, title: "Games", detail: "Pool, darts, chess & more", href: "/games" },
  { icon: Sparkles, title: "Spa", detail: "Massage, facials, sauna", href: "/services" },
  { icon: Scissors, title: "Barber", detail: "The executive chair", href: "/services" },
  { icon: BedDouble, title: "Rooms", detail: "Stay the night", href: "/accommodation" },
  { icon: Trees, title: "Garden", detail: "Lawn and veranda", href: "/gallery" },
] as const;

const eyebrowLight = "flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#80683c]";
const eyebrowDark = "flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-(--accent)";
const headingClass = "mt-3 text-3xl font-light leading-[1.05] tracking-[-0.035em] sm:text-4xl lg:text-[2.75rem]";
const sectionPad = "scroll-mt-32 px-5 py-10 sm:px-8 sm:py-14 lg:px-10 lg:py-20";

/** Weekly offers in the order of the week they start on, then dated offers. */
function orderOffers(posters: PosterDetails[]): PosterDetails[] {
  const firstDay = (poster: PosterDetails) =>
    poster.weekdays.length === 7 ? -1 : Math.min(...poster.weekdays.map((day) => WEEK_ORDER.indexOf(day as (typeof WEEK_ORDER)[number])));
  const weekly = posters.filter((poster) => poster.weekdays.length > 0).sort((a, b) => firstDay(a) - firstDay(b));
  return [...weekly, ...posters.filter((poster) => poster.weekdays.length === 0)];
}

export default async function ResortPage() {
  const [chapters, posters] = await Promise.all([getMenuChapters(), listLivePosterDetails()]);
  const offers = orderOffers(posters.filter((poster) => poster.kind !== "announcement"));

  const sections: SectionLink[] = [
    { id: "kitchen", label: "Kitchen" },
    { id: "bar", label: "Bar" },
    ...(offers.length > 0 ? [{ id: "offers", label: "Offers" }] : []),
    { id: "lounge", label: "Lounge" },
    { id: "wellness", label: "Spa & barber" },
    { id: "visit", label: "Visit" },
  ];

  const moreChapters = FOOD_CHAPTERS.map((id) => chapters.find((chapter) => chapter.id === id)).filter(
    (chapter): chapter is Chapter => chapter !== undefined,
  );
  const shisha = pickSection(chapters, shishaPick);

  return (
    <>
      <Navbar />

      <main>
        {/* Hero */}
        <section className="relative overflow-hidden bg-[#0b0b0a] px-5 pb-8 pt-24 text-white sm:px-8 sm:pb-12 sm:pt-28 lg:px-10 lg:pb-16 lg:pt-32">
          <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-0 h-[36rem] w-[36rem] rounded-full bg-(--accent)/10 blur-3xl" />

          <div className="relative mx-auto grid max-w-7xl items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7 lg:pb-6">
              <p className={eyebrowDark}>
                <span className="h-px w-7 bg-(--accent)" />
                Kileleshwa, Nairobi
              </p>
              <h1 className="mt-4 text-[clamp(2.5rem,10vw,5.25rem)] font-light leading-[0.92] tracking-[-0.045em]">
                The resort.
                <span className="mt-1 block text-[0.62em] leading-[1.05] tracking-[-0.035em] text-white/35 sm:whitespace-nowrap">
                  Eat, drink, stay a while.
                </span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-white/65 sm:text-base">
                A kitchen cooking from breakfast through dinner, a bar for mocktails and cocktails, a lounge for long evenings, and a spa
                and barber down the hall. All under one roof.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/menu"
                  className="inline-flex min-h-12 items-center gap-3 rounded-full bg-(--accent) px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0b0b0a] transition-colors hover:bg-(--accent-light)"
                >
                  <BookOpen size={16} strokeWidth={1.6} aria-hidden="true" />
                  Open the menu
                </Link>
                <Link
                  href={offers.length > 0 ? "#offers" : "#kitchen"}
                  className="group inline-flex min-h-12 items-center gap-3 rounded-full border border-white/20 px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0b0b0a]"
                >
                  {offers.length > 0 ? "This week's offers" : "See the kitchen"}
                  <ArrowDownRight size={15} strokeWidth={1.5} aria-hidden="true" className="transition-transform group-hover:translate-y-0.5" />
                </Link>
              </div>
            </div>

            <div className="relative lg:col-span-5">
              <MediaFrame
                media={kitchenFeatures[0].media}
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="aspect-4/3 sm:aspect-video lg:aspect-4/5"
              >
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/70 to-transparent" />
                <p className="absolute bottom-4 left-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-(--accent)" aria-hidden="true" />
                  Filmed in our kitchen
                </p>
              </MediaFrame>
              <div className="absolute -bottom-6 -left-6 hidden w-44 overflow-hidden rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.6)] ring-4 ring-[#0b0b0a] lg:block xl:w-52">
                <Image
                  src="/images/resort/reception-sign.webp"
                  alt="The Hideaway Spa and Resort sign on the wood-panelled wall at reception"
                  width={1600}
                  height={900}
                  sizes="208px"
                  className="h-auto w-full"
                />
              </div>
            </div>
          </div>
        </section>

        <SectionNav sections={sections} />

        {/* At a glance */}
        <section aria-label="At a glance" className="bg-[#f3efe6] px-5 py-6 text-[#0b0b0a] sm:px-8 sm:py-8 lg:px-10">
          <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-black/10 bg-black/10 sm:grid-cols-4 lg:grid-cols-8">
            {amenities.map(({ icon: Icon, title, detail, href }) => (
              <li key={title} className="bg-[#f3efe6]">
                <Link href={href} className="group flex h-full items-center gap-3 p-3.5 transition-colors hover:bg-white sm:flex-col sm:items-start sm:gap-2 sm:p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#80683c]/30 text-[#80683c] transition-colors group-hover:bg-[#80683c] group-hover:text-white">
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium tracking-[-0.01em]">{title}</span>
                    <span className="block truncate text-[12px] text-black/50">{detail}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Kitchen */}
        <section id="kitchen" aria-labelledby="kitchen-title" className={`${sectionPad} bg-[#f3efe6] pt-4! text-[#0b0b0a] sm:pt-6!`}>
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className={eyebrowLight}>
                  <span className="h-px w-8 bg-[#80683c]" />
                  The kitchen
                </p>
                <h2 id="kitchen-title" className={headingClass}>
                  Cooked to order. <span className="text-black/35">Plated with care.</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-6 text-black/60 sm:text-right">
                A taste of the menu, with today&apos;s prices. The full menu turns like a book.
              </p>
            </div>

            <div className="mt-8 space-y-10 sm:mt-12 sm:space-y-16">
              <Feature feature={kitchenFeatures[0]} chapters={chapters} />

              {/* The plates: photographed and filmed at the resort */}
              <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0">
                {kitchenPlates.map((plate) => (
                  <li key={plate.caption} className="reveal w-[70%] shrink-0 snap-start sm:w-auto">
                    <MediaFrame media={plate.media} sizes="(max-width: 640px) 70vw, 33vw" className="aspect-4/5 bg-[#d7d1c4]">
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-linear-to-t from-black/60 to-transparent" />
                      <p className="absolute bottom-3 left-4 text-[13px] text-white">{plate.caption}</p>
                    </MediaFrame>
                  </li>
                ))}
              </ul>

              <Feature feature={kitchenFeatures[1]} chapters={chapters} reverse />
              <Feature feature={kitchenFeatures[2]} chapters={chapters} />
            </div>

            {moreChapters.length > 0 && (
              <div className="mt-10 border-t border-black/10 pt-6 sm:mt-14">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/45">More from the kitchen</p>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {moreChapters.map((chapter) => (
                    <li key={chapter.id}>
                      <Link
                        href={menuHref(chapter.id)}
                        className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white/50 px-4 py-2 text-[13px] transition-colors hover:border-[#0b0b0a] hover:bg-[#0b0b0a] hover:text-white"
                      >
                        {chapter.title}
                        <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" className="opacity-50" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>

        {/* Bar */}
        <section id="bar" aria-labelledby="bar-title" className={`${sectionPad} bg-[#0b0b0a] text-white`}>
          <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <p className={eyebrowDark}>
                <span className="h-px w-7 bg-(--accent)" />
                The bar
              </p>
              <h2 id="bar-title" className={headingClass}>
                Shaken, stirred, <span className="text-white/40">poured slow.</span>
              </h2>
              <p className="mt-4 max-w-md text-sm leading-7 text-white/60">
                Mocktails, the classic cocktails, wine by the glass, and spirits neat, over ice or with a mixer.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
                {barImages.map((media, index) => (
                  <MediaFrame
                    key={index}
                    media={media}
                    sizes="(max-width: 1024px) 50vw, 20vw"
                    className={`reveal aspect-3/4 ${index === 1 ? "translate-y-6 sm:translate-y-10" : ""}`}
                  />
                ))}
              </div>
            </div>

            <div className="grid content-start gap-8 pt-4 sm:grid-cols-2 sm:gap-10 lg:col-span-7 lg:pt-14">
              {barPicks.map((pick) => {
                const picked = pickSection(chapters, pick);
                return picked ? <DishList key={pick.sectionId} picked={picked} heading={pick.title} tone="dark" /> : null;
              })}
            </div>
          </div>
        </section>

        {/* Offers */}
        {offers.length > 0 && (
          <section id="offers" aria-labelledby="offers-title" className={`${sectionPad} border-t border-white/10 bg-[#11110f] text-white`}>
            <div className="mx-auto max-w-7xl">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className={eyebrowDark}>
                    <span className="h-px w-7 bg-(--accent)" />
                    Offers
                  </p>
                  <h2 id="offers-title" className={headingClass}>
                    Every week, <span className="text-white/40">something to look forward to.</span>
                  </h2>
                </div>
                <p className="max-w-sm text-sm leading-6 text-white/55 sm:text-right">Tap a poster to see it in full.</p>
              </div>
              <WeeklyOffers posters={offers} />
            </div>
          </section>
        )}

        {/* Lounge & games */}
        <section id="lounge" aria-labelledby="lounge-title" className={`${sectionPad} bg-[#f3efe6] text-[#0b0b0a]`}>
          <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <MediaFrame media={loungeClip} sizes="(max-width: 1024px) 100vw, 40vw" className="reveal aspect-4/5 max-h-[78svh] bg-[#d7d1c4] lg:col-span-5">
              <p className="absolute left-4 top-4 rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-(--accent-light) backdrop-blur-sm">
                Game night
              </p>
            </MediaFrame>

            <div className="lg:col-span-7">
              <p className={eyebrowLight}>
                <span className="h-px w-8 bg-[#80683c]" />
                The lounge
              </p>
              <h2 id="lounge-title" className={headingClass}>
                Rack them up. <span className="text-black/35">Stay for one more.</span>
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-black/60 sm:text-base">
                Gold-trimmed chairs, deep sofas and the pool table at the centre of it all. Pull up a chair with something from the bar,
                with darts, chess, cards and table tennis close by.
              </p>

              <div className="mt-6 grid items-start gap-6 sm:grid-cols-2 sm:gap-8">
                {shisha && <DishList picked={shisha} heading="Shisha in the lounge" />}
                <div className="flex flex-col gap-4 rounded-2xl border border-black/10 bg-white/60 p-5">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#80683c]">The games room</p>
                    <p className="mt-2 text-sm leading-6 text-black/60">Pool, chess, cards, table tennis, darts and badminton on the lawn.</p>
                  </div>
                  <Link href="/games" className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em]">
                    See the games
                    <ArrowUpRight size={14} strokeWidth={1.6} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Spa, barber, rooms */}
        <section id="wellness" aria-labelledby="wellness-title" className={`${sectionPad} border-t border-black/10 bg-[#f3efe6] text-[#0b0b0a]`}>
          <div className="mx-auto max-w-7xl">
            <p className={eyebrowLight}>
              <span className="h-px w-8 bg-[#80683c]" />
              Down the hall
            </p>
            <h2 id="wellness-title" className={headingClass}>
              Unwind properly. <span className="text-black/35">Leave looking sharp.</span>
            </h2>

            <ul className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4">
              {[
                {
                  title: "The spa",
                  detail: "Massage, facials, body treatments and the sauna.",
                  href: "/services",
                  cta: "Spa services",
                  image: "/images/services/hot-stone-massage.webp",
                  alt: "A hot stone massage in the spa",
                },
                {
                  title: "The barber",
                  detail: "Cuts, shaves and head care in the executive chair.",
                  href: "/services",
                  cta: "Grooming",
                  image: "/images/venue/barber-stations-chandelier.webp",
                  alt: "The barber stations under a chandelier",
                },
                {
                  title: "The rooms",
                  detail: "Make an evening of it and stay the night.",
                  href: "/accommodation",
                  cta: "See the rooms",
                  image: "/images/grounds/house-front-courtyard.webp",
                  alt: "The front of the house from the courtyard",
                },
              ].map((card) => (
                <li key={card.title} className="reveal">
                  <Link href={card.href} className="group relative block aspect-4/3 overflow-hidden rounded-2xl bg-[#d7d1c4] sm:aspect-4/5 lg:aspect-4/3">
                    <Image
                      src={card.image}
                      alt={card.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 33vw"
                      className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                      <h3 className="text-xl font-light tracking-[-0.02em]">{card.title}</h3>
                      <p className="mt-1 text-[13px] leading-5 text-white/70">{card.detail}</p>
                      <span className="mt-3 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-(--accent-light)">
                        {card.cta}
                        <ArrowUpRight size={13} strokeWidth={1.6} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" aria-labelledby="visit-title" className={`${sectionPad} bg-[#0b0b0a] text-white`}>
          <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="grid grid-cols-5 gap-3 sm:gap-4 lg:col-span-6">
              <div className="reveal relative col-span-3 aspect-4/5 overflow-hidden rounded-2xl sm:aspect-square">
                <Image
                  src="/images/resort/reception-sign.webp"
                  alt="The Hideaway Spa and Resort sign on the wood-panelled wall at reception"
                  fill
                  sizes="(max-width: 1024px) 60vw, 30vw"
                  className="object-cover object-[40%_center]"
                />
              </div>
              <div className="reveal relative col-span-2 aspect-2/5 self-end overflow-hidden rounded-2xl sm:aspect-2/3">
                <Image
                  src="/images/resort/reception-desk.webp"
                  alt="The reception desk under the lit Hideaway sign, with flowers and a gold mask on the counter"
                  fill
                  sizes="(max-width: 1024px) 40vw, 20vw"
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className={eyebrowDark}>
                <span className="h-px w-7 bg-(--accent)" />
                Come by
              </p>
              <h2 id="visit-title" className={headingClass}>
                Your table is waiting. <span className="text-white/40">Your seat too.</span>
              </h2>
              <p className="mt-4 flex items-start gap-3 text-sm leading-6 text-white/65">
                <MapPin size={16} strokeWidth={1.5} aria-hidden="true" className="mt-1 shrink-0 text-(--accent)" />
                <a href={businessContact.location.googleMapsUrl} target="_blank" rel="noopener noreferrer" className="underline decoration-white/25 underline-offset-4 hover:decoration-white">
                  {businessContact.location.address}
                </a>
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <Link
                  href="/menu"
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-(--accent) px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0b0b0a] transition-colors hover:bg-(--accent-light)"
                >
                  <BookOpen size={15} strokeWidth={1.6} aria-hidden="true" />
                  Open the full menu
                </Link>
                <a
                  href={businessContact.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/20 px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0b0b0a]"
                >
                  <MessageCircle size={15} strokeWidth={1.6} aria-hidden="true" />
                  Reserve on WhatsApp
                </a>
                <a
                  href={businessContact.primaryPhoneHref}
                  className="inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-white/20 px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition-colors hover:bg-white hover:text-[#0b0b0a]"
                >
                  <Phone size={14} strokeWidth={1.6} aria-hidden="true" />
                  {businessContact.primaryPhone}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

/**
 * A part of the menu shown with its media: the photo or clip on one side, the
 * live dishes on the other. `reverse` swaps the sides from tablet up.
 */
function Feature({ feature, chapters, reverse = false }: { feature: MenuFeature; chapters: Chapter[]; reverse?: boolean }) {
  const picked = pickSection(chapters, feature.pick);
  const hours = feature.pick.chapterId === "breakfast" ? picked?.chapter.footnote : undefined;

  return (
    <article id={feature.id} className="grid scroll-mt-32 items-center gap-6 sm:grid-cols-12 sm:gap-8 lg:gap-14">
      <MediaFrame
        media={feature.media}
        sizes="(max-width: 640px) 100vw, 45vw"
        className={`reveal aspect-4/3 bg-[#d7d1c4] sm:col-span-5 sm:aspect-4/5 ${reverse ? "sm:order-2" : ""}`}
      />

      <div className={`sm:col-span-7 ${reverse ? "sm:order-1" : ""}`}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-black/45">{feature.eyebrow}</p>
        <h3 className="mt-2 text-2xl font-light leading-tight tracking-[-0.03em] sm:text-3xl">{feature.title}</h3>
        <p className="mt-3 max-w-lg text-sm leading-6 text-black/60">{feature.blurb}</p>
        {hours && <p className="mt-3 inline-flex rounded-full bg-[#80683c]/10 px-3 py-1 text-[12px] text-[#80683c]">{hours}</p>}
        {picked && (
          <div className="mt-5 max-w-xl">
            <DishList picked={picked} />
          </div>
        )}
      </div>
    </article>
  );
}
