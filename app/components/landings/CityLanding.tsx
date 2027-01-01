import Link from "next/link";
import {
  aboutGuarantees,
  cityFullSlug,
  contactInfo,
  getCityBySlug,
  localAdvantages,
  localServices,
  pricingTiers,
  projects,
  siteConfig,
  type LocalCity,
} from "@/data";
import { serializeJsonLd } from "@/lib/seo";
import PageHeader from "../PageHeader";
import Button, { MoreLink } from "../ui/Button";
import FaqList from "../ui/FaqList";
import FinalCta from "../ui/FinalCta";
import Portrait from "../ui/Portrait";
import ProjectTile from "../ui/ProjectTile";
import Rows from "../ui/Rows";
import SectionHeading from "../ui/SectionHeading";
import Steps from "../ui/Steps";
import WhatsAppButton from "../ui/WhatsAppButton";

const proofSlugsByCity: Record<string, string[]> = {
  cotonou: ["archiform", "weman-lms", "afcom"],
  "abomey-calavi": ["weman-lms", "archiform", "afcom"],
  "porto-novo": ["archiform", "weman-lms", "afcom"],
  parakou: ["afcom", "weman-lms", "archiform"],
  djougou: ["afcom", "archiform", "weman-lms"],
  bohicon: ["afcom", "archiform", "weman-lms"],
  abomey: ["archiform", "weman-lms", "afcom"],
  lokossa: ["weman-lms", "archiform", "afcom"],
  ouidah: ["archiform", "weman-lms", "afcom"],
  natitingou: ["archiform", "afcom", "weman-lms"],
  kandi: ["afcom", "weman-lms", "archiform"],
  malanville: ["afcom", "archiform", "weman-lms"],
  savalou: ["afcom", "archiform", "weman-lms"],
  "dassa-zoume": ["archiform", "afcom", "weman-lms"],
  "seme-podji": ["weman-lms", "afcom", "archiform"],
  come: ["archiform", "afcom", "weman-lms"],
};

const needs = [
  {
    title: "Être plus facile à trouver",
    description:
      "Je vous aide à présenter votre activité, vos services et les moyens de vous joindre sur le web.",
  },
  {
    title: "Arrêter de répéter les mêmes tâches",
    description:
      "Si vos commandes, vos inscriptions ou vos stocks deviennent difficiles à suivre, je les réunis dans un seul outil.",
  },
  {
    title: "Travailler depuis le terrain",
    description:
      "Nous prévoyons une utilisation sur téléphone, des fonctions hors ligne ou les moyens de paiement de vos clients.",
  },
];

const course = [
  {
    title: "On échange",
    description: "Vous m’expliquez votre activité, ce qui vous manque et le résultat attendu.",
  },
  {
    title: "Je prépare le plan et le devis",
    description: "Je détaille les fonctions prévues, le prix et le calendrier.",
  },
  {
    title: "Vous suivez le développement",
    description: "Je vous montre les avancées. Vous validez chaque étape importante.",
  },
  {
    title: "Je vous accompagne",
    description:
      "Je mets l’outil en ligne, je vous forme et je reste disponible après la livraison.",
  },
];

export default function CityLanding({ city }: { city: LocalCity }) {
  const url = `${siteConfig.url}/${cityFullSlug(city)}`;
  const nearbyCities = city.nearby
    .map((slug) => getCityBySlug(slug))
    .filter((c) => c !== undefined);
  const proofProjects = (
    proofSlugsByCity[city.slug] ?? ["archiform", "afcom", "weman-lms"]
  )
    .slice(0, 2)
    .map((slug) => projects.find((project) => project.slug === slug))
    .filter((project) => project !== undefined);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${url}#service`,
        name: `${siteConfig.name}, Développeur Web & Mobile à ${city.name}`,
        description: city.metaDescription,
        url,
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
        areaServed: {
          "@type": "City",
          name: city.name,
          containedInPlace: {
            "@type": "AdministrativeArea",
            name: `${city.department}, Bénin`,
          },
        },
        provider: { "@id": `${siteConfig.url}/#person` },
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
            name: "Développeur Web au Bénin",
            item: `${siteConfig.url}/developpeur-web-benin`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: city.name,
            item: url,
          },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: city.faq.map((item) => ({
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
        title={`Développeur Web & Mobile à ${city.name}`}
        description={`Je conçois et je développe la plateforme web ou l’application mobile de votre activité à ${city.name}, de bout en bout.`}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Développeur Web au Bénin", href: "/developpeur-web-benin" },
          { label: city.name },
        ]}
        piece="ville"
      >
        <div className="flex flex-wrap gap-3 mt-2">
          <WhatsAppButton
            label="Parler de mon projet"
            message={`Bonjour Néhémie, j’ai un projet à ${city.name}. Voici mon besoin :`}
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
              Je vous accompagne à {city.name}
            </h2>
            <div data-reveal className="prose">
              {city.intro.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </div>
          <div className="gap-10 grid">
            <SectionHeading title={`Ce que je peux mettre en place à ${city.name}`} />
            <Rows items={city.opportunities} />
          </div>
        </div>
      </section>

      <section className="leaf">
        <div className="gap-12 md:gap-16 grid wrap">
          <SectionHeading
            title="De quoi avez-vous besoin ?"
            text="Avant de parler de technologie, j’aimerais comprendre ce que vous voulez rendre plus simple pour votre équipe ou vos clients."
          />
          <ul className="gap-5 grid md:grid-cols-3">
            {needs.map((need) => (
              <li key={need.title} data-reveal className="content-start gap-3 grid p-7 md:p-9 card">
                <h3 className="t-3">{need.title}</h3>
                <p className="text-soft">{need.description}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="gap-12 grid">
            <SectionHeading
              title="Des projets déjà développés"
              text={`Des besoins proches de ceux des entreprises et des organisations de ${city.name}.`}
              action={<MoreLink href="/projects">Tous les projets</MoreLink>}
            />
            <div className="gap-x-10 gap-y-12 grid md:grid-cols-2">
              {proofProjects.map((project) => (
                <ProjectTile key={project.slug} project={project} />
              ))}
            </div>
          </div>
          <div className="gap-10 grid">
            <SectionHeading title={`Mes services à ${city.name}`} />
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

      <section className="leaf deep">
        <div className="items-center gap-14 lg:gap-24 grid lg:grid-cols-[22rem_1fr] wrap">
          <div data-reveal className="max-lg:max-w-72">
            <Portrait sizes="(min-width: 64rem) 22rem, 72vw" />
          </div>
          <div data-reveal className="justify-items-start gap-7 grid">
            <h2 className="t-2">Je suis Néhémie Gandonou</h2>
            <p className="max-w-2xl lead">
              Développeur de logiciels béninois, je vous accompagne moi-même du premier échange à la mise
              en service. J’ai plus de 4 ans d’expérience et plus de 15 projets livrés. Mon rôle est
              de comprendre votre activité, puis de développer l’outil dont elle a besoin.
            </p>
            <ul className="dots">
              {aboutGuarantees.slice(0, 3).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <MoreLink href="/about">Mon parcours</MoreLink>
          </div>
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.4fr]">
            <div data-reveal className="justify-items-start gap-6 grid lg:top-32 lg:sticky">
              <h2 className="t-2">Comment le projet se déroule</h2>
              <p className="text-soft">
                Un site de présentation commence à 170 000 FCFA. Les applications sont chiffrées
                selon le besoin, avant de commencer.
              </p>
              <MoreLink href="/tarifs">Consulter les tarifs</MoreLink>
            </div>
            <div data-reveal>
              <Steps items={course} />
            </div>
          </div>

          <div className="gap-10 grid">
            <SectionHeading title={`Votre activité à ${city.name}`} />
            <div className="gap-10 lg:gap-24 grid md:grid-cols-2">
              <div data-reveal className="content-start gap-5 grid">
                <h3 className="t-4">Repères locaux</h3>
                <ul className="dots">
                  {city.anchors.map((anchor) => (
                    <li key={anchor}>{anchor}</li>
                  ))}
                </ul>
              </div>
              <div data-reveal className="content-start gap-5 grid">
                <h3 className="t-4">Travailler avec un développeur béninois</h3>
                <ul className="dots">
                  {localAdvantages.slice(0, 4).map((advantage) => (
                    <li key={advantage}>{advantage}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="leaf">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="items-start gap-10 lg:gap-24 grid lg:grid-cols-[1fr_1.6fr]">
            <h2 data-reveal className="lg:top-32 lg:sticky t-2">
              Vos questions, à {city.name}
            </h2>
            <FaqList items={city.faq} />
          </div>

          {nearbyCities.length > 0 && (
            <div className="gap-8 grid">
              <SectionHeading
                title={`Autour de ${city.name}`}
                action={<MoreLink href="/developpeur-web-benin">Partout au Bénin</MoreLink>}
              />
              <ul className="gap-x-10 grid sm:grid-cols-2 lg:grid-cols-3">
                {nearbyCities.map((nearby) => (
                  <li key={nearby.slug}>
                    <Link href={`/${cityFullSlug(nearby)}`} className="place">
                      <span className="t-4">Développeur web à {nearby.name}</span>
                      <span className="note">{nearby.tagline}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <FinalCta
        title={`Un projet à ${city.name} ?`}
        text="Décrivez-moi votre activité et ce que vous aimeriez rendre plus simple."
        whatsappMessage={`Bonjour Néhémie, j’ai un projet à ${city.name} et j’aimerais en discuter avec vous.`}
        secondary={{ href: "/contact", label: "Demander un devis" }}
      />
    </>
  );
}
