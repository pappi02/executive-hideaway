import LoopVideo from "./LoopVideo";

/** Short clips of the venue from the owner's November 2026 footage (public/videos). */
const clips = [
  {
    id: "arrival",
    src: "/videos/hideaway-evening-arrival.mp4",
    poster: "/videos/hideaway-evening-arrival-poster.webp",
    title: "Arriving",
    caption: "The house and parking, lit up for the evening.",
    // Lead tile: large on every screen size.
    tile: "col-span-2 aspect-video lg:row-span-2 lg:aspect-auto",
  },
  {
    id: "entrance",
    src: "/videos/hideaway-evening-entrance.mp4",
    poster: "/videos/hideaway-evening-entrance-poster.webp",
    title: "The way in",
    caption: "Through the front door and into the warm light.",
    tile: "aspect-4/3 lg:aspect-auto",
  },
  {
    id: "veranda",
    src: "/videos/hideaway-evening-veranda-lights.mp4",
    poster: "/videos/hideaway-evening-veranda-lights-poster.webp",
    title: "The veranda",
    caption: "Lit up in pink as the evening comes in.",
    tile: "aspect-4/3 lg:aspect-auto",
  },
  {
    id: "garden",
    src: "/videos/hideaway-garden-pan.mp4",
    poster: "/videos/hideaway-garden-pan-poster.webp",
    title: "The garden",
    caption: "Green lawn, tall trees and room to breathe.",
    tile: "col-span-2 aspect-[2/1] lg:aspect-auto",
  },
];

/**
 * "Take a look around": short, silent venue clips on the homepage, laid out as
 * one lead clip with three smaller ones around it, captions over the footage.
 */
export default function LookAround() {
  return (
    <section
      id="look-around"
      aria-labelledby="look-around-title"
      className="border-t border-white/10 bg-[#0b0b0a] px-5 py-10 text-white sm:px-8 sm:py-14 lg:px-10 lg:py-20"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.3em] text-(--accent)">
              <span className="h-px w-7 bg-(--accent)" />
              Take a look around
            </p>

            <h2
              id="look-around-title"
              className="mt-3 text-3xl font-light leading-[1.05] tracking-[-0.035em] sm:text-4xl lg:text-[2.75rem]"
            >
              Before you arrive.{" "}
              <span className="text-white/40">See the place.</span>
            </h2>
          </div>

          <p className="max-w-sm text-sm leading-6 text-white/60 sm:text-right">
            A few moments from an evening at the Hideaway, and the garden by
            day. Filmed on site.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:gap-4 lg:h-[34rem] lg:grid-cols-4 lg:grid-rows-2">
          {clips.map((clip, index) => (
            <figure
              key={clip.id}
              className={`group relative overflow-hidden rounded-2xl bg-white/5 ${clip.tile}`}
            >
              <LoopVideo
                src={clip.src}
                poster={clip.poster}
                label={`${clip.title}: ${clip.caption}`}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
              />
              <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/70 via-black/0 to-black/0" />
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4 lg:p-5">
                <span
                  className={`block font-light tracking-[-0.01em] ${
                    index === 0 ? "text-xl sm:text-2xl" : "text-base sm:text-lg"
                  }`}
                >
                  {clip.title}
                </span>
                <span
                  className={`mt-0.5 text-[13px] leading-5 text-white/70 ${
                    index === 0 || index === 3 ? "block" : "hidden sm:block"
                  }`}
                >
                  {clip.caption}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
