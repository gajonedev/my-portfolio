import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import FinalCta from "../components/ui/FinalCta";
import ProjectTile from "../components/ui/ProjectTile";
import { projects, siteConfig } from "@/data";

const url = `${siteConfig.url}/projects`;

export const metadata: Metadata = {
  title: "Projets & Réalisations | Plateformes web & Apps mobiles",
  description:
    "Plateformes web et applications mobiles : contexte, rôle, captures et état actuel des projets clients et des prototypes.",
  alternates: { canonical: url },
  openGraph: {
    title: "Projets & Réalisations d’un développeur web et mobile au Bénin",
    description:
      "Plateformes web et applications mobiles, avec le contexte et l’état actuel de chaque projet.",
    url,
    type: "website",
    locale: "fr_BJ",
  },
};

export default function ProjectsPage() {
  return (
    <>
      <PageHeader
        title="Ce que j’ai développé"
        description="Des logiciels pour des clients, et des prototypes pour explorer une idée. Pour chacun : le besoin de départ, mes choix, et où il en est."
        piece="projets"
      />
      <section className="leaf leaf-sheet">
        <div className="wrap wall">
          {projects.map((project, index) => (
            <ProjectTile key={project.slug} project={project} level="h2" priority={index === 0} />
          ))}
        </div>
      </section>
      <FinalCta
        title="Le prochain pourrait être le vôtre"
        text="Présentez-moi votre activité et ce que vous aimeriez rendre possible."
      />
    </>
  );
}
