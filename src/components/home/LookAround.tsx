import LoopVideo from "./LoopVideo";

/** Short clips of the venue from the owner's November 2026 footage (public/videos). */
const clips = [
  {
    id: "arrival",
    src: "/videos/hideaway-evening-arrival.mp4",
    poster: "/videos/hideaway-evening-arrival-poster.webp",
    title: "Arriving",
    caption: "The house and parking, lit up for the evening.",
  },
  {
    id: "entrance",
    src: "/videos/hideaway-evening-entrance.mp4",
    poster: "/videos/hideaway-evening-entrance-poster.webp",
    title: "The way in",
    caption: "Through the front door and into the warm light.",
  },
  {
    id: "veranda",
    src: "/videos/hideaway-evening-veranda-lights.mp4",
    poster: "/videos/hideaway-evening-veranda-lights-poster.webp",
    title: "The veranda",
    caption: "Lit up in pink as the evening comes in.",
  },
  {
    id: "garden",
    src: "/videos/hideaway-garden-pan.mp4",
    poster: "/videos/hideaway-garden-pan-poster.webp",
    title: "The garden",
    caption: "Green lawn, tall trees and room to breathe.",
  },
];

/** "Take a look around": a strip of short, silent venue clips on the homepage. */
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

        <div className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 lg:gap-5">
          {clips.map((clip) => (
            <figure
              key={clip.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-white/3"
            >
              <div className="relative aspect-video bg-white/5">
                <LoopVideo
                  src={clip.src}
                  poster={clip.poster}
                  label={`${clip.title}: ${clip.caption}`}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </div>
              <figcaption className="flex items-baseline gap-3 px-4 py-3 sm:px-5">
                <span className="text-base font-light tracking-[-0.01em] sm:text-lg">
                  {clip.title}
                </span>
                <span className="text-sm text-white/50">{clip.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
