import Image from "next/image";
import LoopVideo from "@/components/home/LoopVideo";
import type { ResortMedia } from "@/data/resort";

/**
 * A photo or a silent looping clip, filling a rounded frame whose size the
 * caller sets (aspect ratio or height). Clips load only when scrolled to and
 * play only while on screen (LoopVideo).
 */
export default function MediaFrame({
  media,
  sizes,
  className = "",
  priority = false,
  children,
}: {
  media: ResortMedia;
  sizes: string;
  className?: string;
  priority?: boolean;
  /** Overlays: captions, badges. */
  children?: React.ReactNode;
}) {
  return (
    <div className={`relative isolate overflow-hidden rounded-2xl bg-[#1d1d1a] ${className}`}>
      {media.kind === "image" ? (
        <Image
          src={media.src}
          alt={media.alt}
          fill
          sizes={sizes}
          priority={priority}
          className={`object-cover ${media.position ?? ""}`}
        />
      ) : (
        <LoopVideo
          src={`/videos/${media.name}.mp4`}
          poster={`/videos/${media.name}-poster.webp`}
          label={media.label}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {children}
    </div>
  );
}
