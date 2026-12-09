
import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight } from "lucide-react";

const HERO_SRC = "/images/hero-new.png";
const HERO_ALT = "A guest enjoying a massage in a warmly lit suite, with dinner and cocktails, a bed, chess, table tennis and darts nearby";

export default function Hero() {
  return (
    <section
      id="home"
      className="bg-[#0b0b0a] pt-17 sm:pt-20 lg:pt-22"
    >
      {/* The image starts below the fixed navbar so the logo never sits on it.
          The photo is landscape (16:9) and fills the section at every width. Narrow
          screens crop in on the massage, on the left of the photo. */}
      <div className="relative flex min-h-[62svh] flex-col overflow-hidden sm:min-h-[56svh] lg:min-h-[68svh]">
        <Image
          src={HERO_SRC}
          alt={HERO_ALT}
          fill
          priority
          sizes="100vw"
          className="object-cover object-[24%_50%] lg:object-center"
        />

        {/* Image treatment */}
        <div className="absolute inset-0 bg-black/10" />

        <div className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent via-40% to-[#0b0b0a]/90 lg:from-transparent lg:via-transparent lg:via-45% lg:to-[#0b0b0a]/85" />

        {/* On large screens the guest and therapist sit on the left of the photo, so the
            text moves to the right and the darkening gradient comes from that side. */}
        <div className="absolute inset-0 hidden bg-linear-to-l from-[#0b0b0a]/70 via-[#0b0b0a]/15 via-50% to-transparent lg:block" />

        {/* Hero Content */}
        <div className="relative z-10 flex flex-1 flex-col justify-end px-5 pb-7 pt-10 sm:px-8 sm:pb-10 sm:pt-12 lg:px-10 lg:py-10">
          <div className="mx-auto w-full max-w-7xl">
            <div className="lg:ml-auto lg:max-w-2xl lg:text-right">
              {/* Eyebrow */}
              <div className="mb-3 flex items-center gap-3 sm:mb-4 lg:justify-end">
                <span className="h-px w-8 bg-(--accent)" />

                <p className="text-[11px] font-medium uppercase tracking-[0.3em] text-(--accent-light)">
                  Resort &middot; Spa &middot; Wellness &middot; Stays
                </p>
              </div>

              {/* Heading */}
              <h1 className="max-w-5xl text-[clamp(2rem,7vw,3.75rem)] lg:text-[clamp(2.75rem,4vw,4rem)] font-light uppercase leading-[0.92] tracking-[-0.04em] text-white">
                The Hideaway
                <br />
                <span className="text-white/80">Spa and Resort</span>
              </h1>

              {/* Description */}
              <p className="mt-4 hidden max-w-md text-sm sm:block leading-6 text-white/70 lg:ml-auto">
                A thoughtful place to stay, unwind, enjoy resort dining, and find
                time for wellness and grooming.
              </p>

              {/* Actions */}
              <div className="mt-5 flex flex-wrap gap-2.5 sm:mt-6 lg:justify-end">
                <Link
                  href="/booking"
                  className="group inline-flex min-h-11 items-center justify-center gap-3 rounded-full bg-(--accent) px-5 sm:px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0b0b0a] transition-all duration-300 hover:bg-(--accent-light)"
                >
                  Book an Appointment

                  <ArrowDownRight
                    size={16}
                    strokeWidth={1.8}
                    className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  />
                </Link>

                <Link
                  href="/resort"
                  className="inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 bg-white/5 px-5 sm:px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/10"
                >
                  Explore the Resort
                </Link>

                <Link
                  href="#about"
                  className="hidden sm:inline-flex min-h-11 items-center justify-center rounded-full border border-white/25 bg-white/5 px-5 sm:px-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/10"
                >
                  Explore
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom information */}
        <div className="absolute bottom-6 left-5 right-5 z-10 hidden items-end justify-end sm:flex lg:hidden">

          <div className="flex items-center gap-3">
            <span className="text-[11px] uppercase tracking-[0.3em] text-white/40">
              Scroll to explore
            </span>

            <span className="h-px w-10 bg-white/25" />
          </div>
        </div>
      </div>
    </section>
  );
}

