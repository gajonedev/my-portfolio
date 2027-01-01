/* eslint-disable @next/next/no-img-element -- small files, already sized */
import type { PieceName } from "@/lib/maquette/pieces";

// A piece of the maquette on a transparent background, rendered beforehand by
// scripts/maquette/stills.mjs: one image for the day, one for the night.
export default function Piece({
  name,
  className = "",
  eager,
}: {
  name: PieceName;
  className?: string;
  /** For the piece that opens a page. */
  eager?: boolean;
}) {
  return (["day", "night"] as const).map((time) => (
    <img
      key={time}
      src={`/maquette/${name}-${time}.webp`}
      alt=""
      width={960}
      height={800}
      // the hidden one (the other theme) is never downloaded
      loading="lazy"
      fetchPriority={eager ? "high" : undefined}
      decoding="async"
      className={`by-${time} ${className}`}
    />
  ));
}
