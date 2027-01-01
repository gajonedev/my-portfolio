import Link from "next/link";
import type { Project } from "@/data/projects";
import ProjectStatus from "./ProjectStatus";
import ProjectVisual from "./ProjectVisual";

export default function ProjectTile({
  project,
  sizes = "(min-width: 64rem) 40rem, 92vw",
  priority,
  level: Title = "h3",
}: {
  project: Project;
  sizes?: string;
  priority?: boolean;
  level?: "h2" | "h3";
}) {
  return (
    <article className="tile" data-reveal>
      <ProjectVisual project={project} sizes={sizes} priority={priority} />
      <div className="gap-2 grid">
        <Title className="t-3">
          <Link href={`/projects/${project.slug}`} className="tile-link">
            {project.name}
          </Link>
        </Title>
        <p className="text-soft">{project.description}</p>
        <p className="flex flex-wrap gap-x-6 gap-y-1 mt-1 text-[0.97rem]">
          <span>{project.sector.split("•")[0].trim()}</span>
          <span>{project.year}</span>
          <ProjectStatus status={project.status} />
        </p>
      </div>
    </article>
  );
}
