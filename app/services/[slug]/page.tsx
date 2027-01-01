import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHeader from "../../components/PageHeader";
import Button, { MoreLink } from "../../components/ui/Button";
import FaqList from "../../components/ui/FaqList";
import FinalCta from "../../components/ui/FinalCta";
import Price from "../../components/ui/Price";
import ProjectTile from "../../components/ui/ProjectTile";
import SectionHeading from "../../components/ui/SectionHeading";
import Steps from "../../components/ui/Steps";
import {
  cityFullSlug,
  contactInfo,
  getCityBySlug,
  getProjectBySlug,
  getServicePageBySlug,
  servicePages,
  siteConfig,
} from "@/data";
import { contactHref } from "@/lib/acquisition";
import { servicePiece } from "@/lib/maquette/pieces";
import { serializeJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return servicePages.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getServicePageBySlug(slug);
  if (!service) return {};

  const url = `${siteConfig.url}/services/${service.slug}`;
  return {
    title: service.metaTitle,
    description: service.metaDescription,
    keywords: service.keywords,
    alternates: { canonical: url },
    openGraph: {
      title: service.metaTitle,
      description: service.metaDescription,
      url,
      type: "website",
      locale: "fr_BJ",
    },
  };
}

export default async function ServicePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const service = getServicePageBySlug(slug);
  if (!service) notFound();

  const url = `${siteConfig.url}/services/${service.slug}`;

  const relatedProjects = service.relatedProjectSlugs
    .map((projectSlug) => getProjectBySlug(projectSlug))
    .filter((project) => project !== undefined);

  const relatedCities = service.relatedCitySlugs
    .map((citySlug) => getCityBySlug(citySlug))
    .filter((city) => city !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: service.title,
        description: service.metaDescription,
        url,
        serviceType: service.shortTitle,
        provider: {
          "@id": `${siteConfig.url}/#person`,
        },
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
            name: "Services",
            item: `${siteConfig.url}/services`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: service.shortTitle,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: service.faq.map((item) => ({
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

  const contact = contactHref(service.slug, `/services/${service.slug}`);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader
        title={service.title}
        description={service.heroDescription}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Services", href: "/services" },
          { label: service.shortTitle },
        ]}
        piece={servicePiece(service.slug)}
      >
        <div className="mt-2">
          <Button href={contact}>Parler de ce projet</Button>
        </div>
      </PageHeader>

      <section className="leaf leaf-sheet">
        <div className="items-start gap-14 lg:gap-24 grid lg:grid-cols-[1.25fr_1fr] wrap">
          <div data-reveal className="prose">
            {service.intro.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
          <div data-reveal className="gap-7 grid p-7 md:p-10 card">
            <h2 className="t-3">Ce que vous recevez</h2>
            <ul className="dots">
              {service.deliverables.map((deliverable) => (
                <li key={deliverable}>{deliverable}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="leaf">
        <div className="gap-12 md:gap-16 grid wrap">
          <SectionHeading
            title="Quelques repères pour votre budget"
            text="Trois exemples pour vous situer. Je prépare ensuite un devis gratuit selon ce que votre logiciel doit faire."
          />
          <div className="gap-5 grid lg:grid-cols-3">
            {service.offers.map((offer) => (
              <article key={offer.name} data-reveal className={`offer ${offer.recommended ? "deep" : ""}`}>
                <div className="gap-3 grid">
                  <h3 className="t-3">{offer.name}</h3>
                  <p className="text-soft">{offer.description}</p>
                </div>
                <ul className="content-start dots">
                  {offer.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <div className="gap-5 grid pt-6 border-t">
                  <div>
                    <p className="text-soft">à partir de</p>
                    <Price value={offer.price} />
                    {offer.priceNote && <p className="mt-2 note">{offer.priceNote}</p>}
                  </div>
                  <Button href={contact} look={offer.recommended ? "main" : "quiet"}>
                    Demander un devis
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="items-start gap-14 lg:gap-24 grid lg:grid-cols-[1fr_1.4fr] wrap">
          <div data-reveal className="lg:top-32 lg:sticky">
            <h2 className="t-2">Du premier échange à la mise en service</h2>
          </div>
          <div data-reveal>
            <Steps items={service.process} />
          </div>
        </div>
      </section>

      {(relatedProjects.length > 0 || relatedCities.length > 0) && (
        <section className="leaf">
          <div className="gap-12 md:gap-16 grid wrap">
            {relatedProjects.length > 0 && (
              <>
                <SectionHeading
                  title="Des projets dans ce domaine"
                  action={<MoreLink href="/projects">Tous les projets</MoreLink>}
                />
                <div className="gap-x-8 gap-y-12 grid sm:grid-cols-2 lg:grid-cols-3">
                  {relatedProjects.map((project) => (
                    <ProjectTile
                      key={project.slug}
                      project={project}
                      sizes="(min-width: 64rem) 26rem, (min-width: 40rem) 46vw, 92vw"
                    />
                  ))}
                </div>
              </>
            )}
            {relatedCities.length > 0 && (
              <p data-reveal className="text-soft">
                Je propose aussi ce service à{" "}
                {relatedCities.map((city, index) => (
                  <span key={city.slug}>
                    {index > 0 && (index === relatedCities.length - 1 ? " et " : ", ")}
                    <Link href={`/${cityFullSlug(city)}`} className="inline-link">
                      {city.name}
                    </Link>
                  </span>
                ))}
                .
              </p>
            )}
          </div>
        </section>
      )}

      <section className="leaf leaf-sheet">
        <div className="items-start gap-10 lg:gap-24 grid lg:grid-cols-[1fr_1.6fr] wrap">
          <div data-reveal className="justify-items-start gap-6 grid lg:top-32 lg:sticky">
            <h2 className="t-2">Vos questions</h2>
            <MoreLink href="/tarifs">Tous les tarifs</MoreLink>
          </div>
          <FaqList items={service.faq} />
        </div>
      </section>

      <FinalCta
        title="Parlons de votre projet"
        text="Dites-moi ce qu’elle doit permettre de faire. Je vous prépare un devis gratuit."
        whatsappMessage={`Bonjour Néhémie, je suis intéressé par votre service « ${service.shortTitle} » et j’aimerais en discuter.`}
        secondary={{ href: contact, label: "Décrire mon projet" }}
      />
    </>
  );
}
