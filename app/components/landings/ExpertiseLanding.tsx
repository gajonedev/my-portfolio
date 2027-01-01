import {
  contactInfo,
  getProjectBySlug,
  getServicePageBySlug,
  siteConfig,
  type Expertise,
} from "@/data";
import { contactHref } from "@/lib/acquisition";
import { serializeJsonLd } from "@/lib/seo";
import PageHeader from "../PageHeader";
import Button, { MoreLink } from "../ui/Button";
import FaqList from "../ui/FaqList";
import FinalCta from "../ui/FinalCta";
import ProjectTile from "../ui/ProjectTile";
import Rows from "../ui/Rows";
import SectionHeading from "../ui/SectionHeading";

export default function ExpertiseLanding({
  expertise,
}: {
  expertise: Expertise;
}) {
  const url = `${siteConfig.url}/${expertise.slug}`;

  const relatedProjects = expertise.relatedProjectSlugs
    .map((slug) => getProjectBySlug(slug))
    .filter((project) => project !== undefined);

  const relatedService = getServicePageBySlug(expertise.relatedServiceSlug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: expertise.title,
        description: expertise.metaDescription,
        url,
        serviceType: `Développement ${expertise.techName}`,
        provider: { "@id": `${siteConfig.url}/#person` },
        areaServed: [
          { "@type": "Country", name: "Bénin" },
          { "@type": "Country", name: "Togo" },
          { "@type": "Country", name: "Côte d’Ivoire" },
        ],
        availableChannel: {
          "@type": "ServiceChannel",
          serviceUrl: `${siteConfig.url}/contact`,
          servicePhone: contactInfo.phoneRaw,
        },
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
            name: expertise.title,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: expertise.faq.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.answer,
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader
        title={expertise.title}
        description={expertise.heroDescription}
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: expertise.title }]}
        piece="expertise"
      >
        <div className="mt-2">
          <Button href={contactHref(expertise.relatedServiceSlug, `/${expertise.slug}`)}>
            Parler de mon projet
          </Button>
        </div>
      </PageHeader>

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.35fr]">
            <h2 data-reveal className="t-2">
              Comment j’utilise {expertise.techName} pour votre projet
            </h2>
            <div data-reveal className="prose">
              {expertise.intro.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="gap-10 grid">
            <SectionHeading title={`Ce que ${expertise.techName} apporte à votre projet`} />
            <Rows items={expertise.strengths} />
          </div>
        </div>
      </section>

      <section className="leaf deep">
        <div className="gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.35fr] wrap">
          <h2 data-reveal className="t-2">
            Ce que je développe avec {expertise.techName}
          </h2>
          <ul data-reveal className="text-[1.1rem] dots">
            {expertise.useCases.map((useCase) => (
              <li key={useCase}>{useCase}</li>
            ))}
          </ul>
        </div>
      </section>

      {relatedProjects.length > 0 && (
        <section className="leaf leaf-sheet">
          <div className="gap-12 md:gap-16 grid wrap">
            <SectionHeading
              title={`Projets réalisés avec ${expertise.techName}`}
              action={<MoreLink href="/projects">Tous les projets</MoreLink>}
            />
            <div className="gap-x-10 gap-y-14 grid md:grid-cols-2">
              {relatedProjects.map((project) => (
                <ProjectTile key={project.slug} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="leaf">
        <div className="items-start gap-10 lg:gap-24 grid lg:grid-cols-[1fr_1.6fr] wrap">
          <div data-reveal className="justify-items-start gap-6 grid lg:top-32 lg:sticky">
            <h2 className="t-2">Vos questions</h2>
            {relatedService && (
              <MoreLink href={`/services/${relatedService.slug}`}>
                {relatedService.shortTitle} : voir le service
              </MoreLink>
            )}
          </div>
          <FaqList items={expertise.faq} />
        </div>
      </section>

      <FinalCta
        title={`Un projet ${expertise.techName} ?`}
        text="Expliquez-moi ce que votre application doit permettre de faire, ou ce qui bloque aujourd’hui."
        whatsappMessage={`Bonjour Néhémie, j’ai un projet ${expertise.techName} et j’aimerais en discuter avec vous.`}
        secondary={{ href: "/tarifs", label: "Voir les tarifs" }}
      />
    </>
  );
}
