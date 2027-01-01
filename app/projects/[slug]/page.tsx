import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "../../components/PageHeader";
import { MoreLink } from "../../components/ui/Button";
import FinalCta from "../../components/ui/FinalCta";
import ProjectGallery from "../../components/ui/ProjectGallery";
import ProjectStatus from "../../components/ui/ProjectStatus";
import ProjectVisual from "../../components/ui/ProjectVisual";
import TitleBlock from "../../components/ui/TitleBlock";
import { getProjectBySlug, projects, siteConfig } from "@/data";
import { contactHref, serviceFromPath } from "@/lib/acquisition";
import { projectPiece } from "@/lib/maquette/pieces";
import { serializeJsonLd } from "@/lib/seo";
import { enumerate } from "@/lib/text";

export const dynamicParams = false;

export function generateStaticParams() {
  return projects
    .filter((project) => project.caseStudy)
    .map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};

  const url = `${siteConfig.url}/projects/${project.slug}`;
  return {
    title: `${project.name} | Étude de cas ${project.sector.split("•")[0].trim()}`,
    description: project.description,
    alternates: { canonical: url },
    openGraph: {
      title: `${project.name} | Étude de cas`,
      description: project.description,
      url,
      type: "article",
    },
  };
}

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project || !project.caseStudy) notFound();

  const { caseStudy } = project;
  const url = `${siteConfig.url}/projects/${project.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#work`,
        name: project.name,
        description: project.description,
        url,
        dateCreated: project.year,
        creator: { "@id": `${siteConfig.url}/#person` },
        keywords: project.tech.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Accueil",
            item: siteConfig.url,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projets",
            item: `${siteConfig.url}/projects`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.name,
            item: url,
          },
        ],
      },
    ],
  };

  const hasShots = project.images.some((image) => image.src);
  const studies = projects.filter((p) => p.caseStudy);
  const next = studies[(studies.findIndex((p) => p.slug === project.slug) + 1) % studies.length];
  // A preview with a link is a site one can already open.
  const online = Boolean(project.link) && project.status !== "in-dev";
  const resultsTitle =
    project.status === "live" || online
      ? "Où en est le projet"
      : project.status === "in-dev"
        ? "Ce qui est en développement"
        : "Ce que fait le prototype";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader
        title={project.name}
        description={project.description}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Projets", href: "/projects" },
          { label: project.name },
        ]}
        piece={hasShots ? undefined : projectPiece(project.slug)}
      >
        {online && project.link && (
          <p>
            <MoreLink href={project.link}>
              {project.link.startsWith("https://play.google.com/")
                ? "Voir l’application sur le Play Store"
                : project.status === "preview"
                  ? "Ouvrir l’aperçu en ligne"
                  : "Ouvrir le site en ligne"}
            </MoreLink>
          </p>
        )}
      </PageHeader>

      <section className="leaf leaf-sheet">
        <div className="gap-16 md:gap-24 grid wrap">
          {hasShots && <ProjectGallery images={project.images} name={project.name} />}

          <div className="items-start gap-14 lg:gap-24 grid lg:grid-cols-[21rem_minmax(0,1fr)]">
            <div className="lg:top-28 lg:sticky">
              <TitleBlock
                items={[
                  project.client && (["Pour", project.client] as const),
                  ["Développé", enumerate(project.scope)],
                  ["Secteur", enumerate(project.sector.split(" • "))],
                  ["Année", project.year],
                  project.status && (["État", <ProjectStatus key="state" status={project.status} />] as const),
                  [project.skills ? "Savoir-faire" : "Outils", project.skills ? enumerate(project.skills) : project.tech.join(", ")],
                ]}
              />
            </div>

            <div className="gap-16 md:gap-20 grid max-w-3xl">
              <div data-reveal className="gap-5 grid">
                <h2 className="t-2">Le besoin</h2>
                <p className="lead">{caseStudy.context}</p>
                <p className="lead">{caseStudy.problem}</p>
              </div>

              <div data-reveal className="gap-8 grid">
                <h2 className="t-2">
                  {project.status === "in-dev" ? "Ce que je développe" : "Ce que j’ai développé"}
                </h2>
                <ol className="steps">
                  {caseStudy.solution.map((step) => (
                    <li key={step.slice(0, 40)}>
                      <p>{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              <div data-reveal className="gap-6 grid p-7 md:p-10 card">
                <h2 className="t-3">{resultsTitle}</h2>
                <ul className="dots">
                  {caseStudy.results.map((result) => (
                    <li key={result.slice(0, 40)}>{result}</li>
                  ))}
                </ul>
              </div>

              {caseStudy.highlights && caseStudy.highlights.length > 0 && (
                <div data-reveal className="gap-6 grid">
                  <h2 className="t-3">Mes choix de conception</h2>
                  <ul className="dots">
                    {caseStudy.highlights.map((highlight) => (
                      <li key={highlight.slice(0, 40)}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {next && next.slug !== project.slug && (
        <section className="leaf">
          <div className="gap-10 grid wrap">
            <article data-reveal className="relative spread tile">
              <ProjectVisual project={next} sizes="(min-width: 64rem) 40rem, 92vw" />
              <div className="gap-4 grid">
                <p className="text-soft">Projet suivant</p>
                <h2 className="t-2">
                  <Link href={`/projects/${next.slug}`} className="tile-link">
                    {next.name}
                  </Link>
                </h2>
                <p className="lead">{next.description}</p>
              </div>
            </article>
          </div>
        </section>
      )}

      <FinalCta
        title="Un besoin qui ressemble à celui-ci ?"
        text="Racontez-moi votre situation. Nous verrons ce qui peut être repris et ce qui doit être pensé pour vous."
        whatsappMessage={`Bonjour Néhémie, j’ai vu l’étude de cas « ${project.name} » et j’ai un projet similaire à discuter.`}
        secondary={{
          href: contactHref(
            serviceFromPath(`/projects/${project.slug}`) ??
              (project.tech.includes("Flutter")
                ? "creation-application-mobile"
                : "creation-application-web"),
            `/projects/${project.slug}`,
          ),
          label: "Décrire mon projet",
        }}
      />
    </>
  );
}
