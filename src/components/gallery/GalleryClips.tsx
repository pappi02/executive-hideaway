import LoopVideo from "@/components/home/LoopVideo";

/** Venue clips from the owner's November 2026 footage (public/videos). */
const clips = [
  {
    name: "hideaway-lounge-chandelier",
    title: "The lounge",
    label: "The lounge under its chandelier, lit warm for the evening.",
    portrait: true,
  },
  {
    name: "hideaway-evening-arrival",
    title: "Arriving",
    label: "The house and parking, lit up for the evening.",
    portrait: false,
  },
  {
    name: "hideaway-evening-entrance",
    title: "The way in",
    label: "Through the front door and into the warm light.",
    portrait: false,
  },
  {
    name: "hideaway-evening-veranda-lights",
    title: "The veranda",
    label: "The veranda lit up in pink as the evening comes in.",
    portrait: false,
  },
  {
    name: "hideaway-garden-pan",
    title: "The garden",
    label: "Green lawn and tall trees in the garden by day.",
    portrait: false,
  },
];

/**
 * "In motion": a sideways strip of short, silent venue clips at the top of the
 * gallery page, above the photo grid. Each clip plays only while it's on screen.
 */
export default function GalleryClips() {
  return (
    <section
      aria-labelledby="gallery-clips-title"
      className="border-b border-black/10 bg-[#f3efe6] px-5 pt-10 pb-6 text-[#0b0b0a] sm:px-8 sm:pt-14 sm:pb-8 lg:px-10 lg:pt-16"
    >
      <div className="mx-auto max-w-7xl">
        <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#80683c]">
          <span className="h-px w-8 bg-[#80683c]" />
          In motion
        </p>
        <h2
          id="gallery-clips-title"
          className="mt-3 text-3xl font-light leading-[1.05] tracking-[-0.035em] sm:text-4xl"
        >
          Filmed on site.
        </h2>

        <ul className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:none] sm:mt-8 sm:gap-4">
          {clips.map((clip) => (
            <li key={clip.name} className="shrink-0 snap-start">
              <figure>
                <LoopVideo
                  src={`/videos/${clip.name}.mp4`}
                  poster={`/videos/${clip.name}-poster.webp`}
                  label={clip.label}
                  className={`block h-[clamp(15rem,52vw,20rem)] rounded-2xl bg-[#d7d1c4] object-cover ${
                    clip.portrait ? "aspect-9/16" : "aspect-video max-w-[calc(100vw-2.5rem)]"
                  }`}
                />
                <figcaption className="mt-2 text-[13px] text-black/55">{clip.title}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
