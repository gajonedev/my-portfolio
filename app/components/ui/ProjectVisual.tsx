import Image from "next/image";
import type { Project } from "@/data/projects";
import { projectPiece } from "@/lib/maquette/pieces";
import Piece from "./Piece";

/** First screenshot of a project, or a piece of the maquette without one. */
export default function ProjectVisual({
  project,
  sizes,
  priority,
}: {
  project: Project;
  sizes: string;
  priority?: boolean;
}) {
  const shot = project.images.find((image) => image.src);
  return (
    <span className="visual" data-kind={shot ? "shot" : "piece"}>
      {shot?.src ? (
        <Image src={shot.src} alt="" width={1920} height={1080} sizes={sizes} priority={priority} />
      ) : (
        <Piece name={projectPiece(project.slug)} />
      )}
    </span>
  );
}
