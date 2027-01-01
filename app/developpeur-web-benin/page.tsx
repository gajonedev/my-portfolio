import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "../components/PageHeader";
import Button from "../components/ui/Button";
import FaqList from "../components/ui/FaqList";
import FinalCta from "../components/ui/FinalCta";
import Rows from "../components/ui/Rows";
import SectionHeading from "../components/ui/SectionHeading";
import WhatsAppButton from "../components/ui/WhatsAppButton";
import {
  beninFaq,
  cityFullSlug,
  contactInfo,
  localAdvantages,
  localCities,
  localServices,
  pricingTiers,
  seoKeywords,
  siteConfig,
} from "@/data";
import { serializeJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Développeur Web & Mobile au Bénin | Cotonou, Porto-Novo, Lokossa",
  description:
    "Développeur web et mobile freelance au Bénin : sites, apps mobiles, e-commerce et paiement Mobile Money. Devis gratuit après un échange sur votre projet, à Cotonou, Porto-Novo et partout au Bénin.",
  keywords: seoKeywords.slice(0, 10),
  alternates: {
    canonical: `${siteConfig.url}/developpeur-web-benin`,
  },
  openGraph: {
    title: "Développeur Web & Mobile au Bénin",
    description:
      "Votre développeur freelance pour des applications web fullstack, apps mobiles, SaaS et e-commerce à Cotonou, Porto-Novo, Lokossa et partout au Bénin.",
    url: `${siteConfig.url}/developpeur-web-benin`,
  },
};

const pageUrl = `${siteConfig.url}/developpeur-web-benin`;

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${pageUrl}#service`,
      name: `${siteConfig.name}, Développeur Web & Mobile au Bénin`,
      description:
        "Développeur web et mobile freelance au Bénin : sites web, applications mobiles, e-commerce et logiciels métier, avec paiement Mobile Money.",
      url: pageUrl,
      image: `${siteConfig.url}/portrait.png`,
      telephone: contactInfo.phoneRaw,
      email: contactInfo.email,
      priceRange: "$$",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Cotonou",
        addressRegion: "Littoral",
        addressCountry: "BJ",
      },
      areaServed: { "@type": "Country", name: "Bénin" },
      provider: { "@id": `${siteConfig.url}/#person` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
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
          name: "Développeur Web au Bénin",
          item: pageUrl,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      mainEntity: beninFaq.map((item) => ({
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

export default function DeveloppeurWebBeninPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader
        title="Développeur Web & Mobile au Bénin"
        description="Je conçois et je développe votre plateforme web ou votre application mobile depuis Cotonou, avec des échanges sur place ou à distance."
        breadcrumbs={[{ label: "Accueil", href: "/" }, { label: "Développeur Web au Bénin" }]}
        piece="benin"
      >
        <div className="flex flex-wrap gap-3 mt-2">
          <WhatsAppButton
            label="Parler de mon projet"
            message="Bonjour Néhémie, j’ai un projet web ou mobile au Bénin et j’aimerais en discuter avec vous."
          />
          <Button href="/projects" look="quiet">
            Voir mes projets
          </Button>
        </div>
      </PageHeader>

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.35fr]">
            <h2 data-reveal className="t-2">
              Votre développeur web freelance au Bénin
            </h2>
            <div data-reveal className="prose">
              <p>
                Je suis <Link href="/about">Néhémie Gandonou</Link>, développeur de logiciels,
                web et mobile, freelance basé à <strong>Cotonou, Bénin</strong>. Je conçois des{" "}
                <strong>plateformes web et logiciels métier</strong> ainsi que des{" "}
                <strong>applications mobiles</strong>. Je traduis votre besoin en un
                logiciel complet, que votre équipe ou vos clients pourront utiliser.
              </p>
              <p>
                Que vous soyez à <strong>Cotonou</strong>, <strong>Porto-Novo</strong>,{" "}
                <strong>Lokossa</strong>, <strong>Parakou</strong> ou ailleurs au Bénin, je peux
                vous accompagner sur place ou à distance. Nous choisissons ensemble comment échanger
                et suivre l’avancement du projet.
              </p>
            </div>
          </div>
          <div className="gap-10 grid">
            <SectionHeading title="Ce que je peux développer pour vous" />
            <Rows
              items={localServices.map((service) => ({
                title: service.title,
                description: service.description,
                href: service.slug && `/services/${service.slug}`,
                aside:
                  service.slug &&
                  `dès ${pricingTiers.find((tier) => tier.serviceSlug === service.slug)?.priceFrom}`,
              }))}
            />
          </div>
        </div>
      </section>

      <section className="leaf">
        <div className="gap-10 md:gap-14 grid wrap">
          <SectionHeading
            title="Les villes où j’interviens"
            text="J’accompagne aussi des projets à distance, au Togo, au Niger, au Burkina Faso, en Côte d’Ivoire et ailleurs."
          />
          <ul className="gap-x-10 grid sm:grid-cols-2 lg:grid-cols-4">
            {localCities.map((city) => (
              <li key={city.slug}>
                <Link href={`/${cityFullSlug(city)}`} className="place">
                  <span className="t-4">{city.name}</span>
                  <span className="note">{city.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="leaf deep">
        <div className="gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.35fr] wrap">
          <h2 data-reveal className="t-2">
            Travailler avec quelqu’un qui est ici
          </h2>
          <ul data-reveal className="text-[1.1rem] dots">
            {localAdvantages.map((advantage) => (
              <li key={advantage}>{advantage}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="items-start gap-10 lg:gap-24 grid lg:grid-cols-[1fr_1.6fr] wrap">
          <h2 data-reveal className="lg:top-32 lg:sticky t-2">
            Vos questions
          </h2>
          <FaqList items={beninFaq} />
        </div>
      </section>

      <FinalCta
        title="Votre projet commence ici"
        text="Décrivez-moi votre activité et ce que vous aimeriez rendre plus simple."
        whatsappMessage="Bonjour Néhémie, j’ai un projet web ou mobile au Bénin et j’aimerais en discuter avec vous."
        secondary={{ href: "/tarifs", label: "Voir les tarifs" }}
      />
    </>
  );
}
