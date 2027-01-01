import Image from "next/image";
import Link from "next/link";
import { projectsPreview } from "@/data";
import { MoreLink } from "../ui/Button";
import ProjectStatus from "../ui/ProjectStatus";
import SectionHeading from "../ui/SectionHeading";
import { enumerate } from "@/lib/text";
import TitleBlock from "../ui/TitleBlock";

// The two screenshots shown on each board: the large one, then the small one.
const SHOTS: Record<string, [number, number]> = {
  "miss-mister-enset": [0, 3],
  agrifresh: [0, 2],
  "weman-lms": [0, 4],
};
// Large captures whose title reaches the right edge: they barely leave the board.
const WIDE_TITLE = new Set(["miss-mister-enset"]);

// Projects as large boards that come to lie on top of each other.
export default function Boards() {
  return (
    <section className="leaf leaf-sheet">
      <div className="gap-14 md:gap-20 grid wrap">
        <SectionHeading
          title="Des logiciels que j’ai développés"
          text="Trois projets menés en entier, de l’écran que l’on touche au serveur qui fait le travail."
          action={<MoreLink href="/projects">Tous les projets</MoreLink>}
        />

        <div className="boards">
          {projectsPreview.map((project, index) => {
            const [large, small] = (SHOTS[project.slug] ?? [0, 1]).map((i) => project.images[i]);
            return (
              <article key={project.slug} className={`board board-${index + 1}`} data-board>
                <div className="board-text">
                  <div className="gap-4 grid">
                    <h3 className="t-2">
                      <Link href={`/projects/${project.slug}`} className="board-link">
                        {project.name}
                      </Link>
                    </h3>
                    <p>{project.description}</p>
                  </div>
                  <TitleBlock
                    items={[
                      project.client && (["Pour", project.client] as const),
                      ["Développé", enumerate(project.scope)],
                      ["Année", project.year],
                      project.status && (["État", <ProjectStatus key="state" status={project.status} />] as const),
                    ]}
                  />
                  <span aria-hidden="true" className="board-more more">
                    Lire l’étude de cas
                  </span>
                </div>
                <div className={`board-shots ${WIDE_TITLE.has(project.slug) ? "board-shots-whole" : ""}`}>
                  {large?.src && (
                    <Image
                      src={large.src}
                      alt={large.alt}
                      width={1920}
                      height={1080}
                      sizes="(min-width: 64rem) 60vw, 92vw"
                      className="board-large"
                    />
                  )}
                  {small?.src && (
                    <Image
                      src={small.src}
                      alt={small.alt}
                      width={1920}
                      height={1080}
                      sizes="(min-width: 64rem) 26vw, 50vw"
                      className="board-small"
                    />
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
