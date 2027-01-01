import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import { PostRow } from "../components/ui/BlogList";
import Button, { MoreLink } from "../components/ui/Button";
import FaqList from "../components/ui/FaqList";
import FinalCta from "../components/ui/FinalCta";
import Price from "../components/ui/Price";
import QuoteCard from "../components/ui/QuoteCard";
import Rows from "../components/ui/Rows";
import SectionHeading from "../components/ui/SectionHeading";
import { alwaysIncluded, priceFactors, pricingFaq, pricingTiers, siteConfig } from "@/data";
import { contactHref } from "@/lib/acquisition";
import { getAllPosts } from "@/lib/blog";
import { serializeJsonLd } from "@/lib/seo";

const url = `${siteConfig.url}/tarifs`;

const TIER_ORDER = [
  "creation-application-web",
  "creation-application-mobile",
  "creation-saas-dashboard",
  "creation-ecommerce",
  "creation-site-vitrine",
  "audit-optimisation",
];

// Cluster « prix » : /tarifs (pilier) renvoie vers les articles coût + paiement
const PRICING_CLUSTER_SLUGS = [
  "combien-coute-site-web-benin-2026",
  "combien-coute-application-mobile-benin-2026",
  "fedapay-kkiapay-paydunya-comparatif",
];

export const metadata: Metadata = {
  title:
    "Tarifs | Prix d’un Site Web, d’une App Mobile ou d’un E-commerce au Bénin",
  description:
    "Combien coûte un site web, une boutique en ligne ou une application mobile au Bénin ? Fourchettes de prix transparentes en FCFA, ce qui est inclus, et devis gratuit selon votre besoin.",
  keywords: [
    "prix site web Bénin",
    "coût application mobile Bénin",
    "tarif création site internet Cotonou",
    "prix boutique en ligne FCFA",
    "devis site web Bénin",
    "combien coûte un site web",
  ],
  alternates: { canonical: url },
  openGraph: {
    title: "Tarifs | Création de sites et applications au Bénin",
    description:
      "Des fourchettes de prix transparentes en FCFA pour votre site web, boutique en ligne ou application mobile. Devis gratuit selon les fonctionnalités dont vous avez besoin.",
    url,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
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
          name: "Tarifs",
          item: url,
        },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${url}#faq`,
      mainEntity: pricingFaq.map((item) => ({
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

export default function TarifsPage() {
  const relatedPosts = getAllPosts().filter((post) =>
    PRICING_CLUSTER_SLUGS.includes(post.slug),
  );

  const tiers = [...pricingTiers].sort(
    (a, b) => TIER_ORDER.indexOf(a.serviceSlug || "") - TIER_ORDER.indexOf(b.serviceSlug || ""),
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader
        title="Quel budget prévoir ?"
        description="Mes prix de départ en FCFA, pour préparer votre budget. Parlez-moi ensuite de votre projet : je vous prépare un devis gratuit."
        piece="tarifs"
      />

      <section className="leaf leaf-sheet">
        <ul className="wrap prices">
          {tiers.map((tier) => (
            <li key={tier.title} data-reveal>
              <div className="content-start justify-items-start gap-3 grid">
                <h2 className="t-3">{tier.title}</h2>
                <p className="text-soft">{tier.description}</p>
                {tier.optionsNote && <p className="note">{tier.optionsNote}</p>}
                {tier.serviceSlug && (
                  <MoreLink href={`/services/${tier.serviceSlug}`}>Voir ce service</MoreLink>
                )}
              </div>
              <ul className="content-start text-[1rem] dots">
                {tier.includes.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <div className="content-start justify-items-start gap-4 grid">
                <div>
                  <p className="text-soft">à partir de</p>
                  <Price value={tier.priceFrom} />
                </div>
                <p className="note">
                  {tier.priceNote}. Délai indicatif : {tier.delay}.
                </p>
                <Button href={contactHref(tier.serviceSlug, "/tarifs")} look="quiet" small>
                  Parler de ce projet
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="leaf">
        <div className="gap-12 md:gap-16 grid wrap">
          <SectionHeading title="Ce qui fait varier le prix" />
          <Rows items={priceFactors} />
        </div>
      </section>

      <section className="leaf deep">
        <div className="gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.3fr] wrap">
          <h2 data-reveal className="t-2">
            Toujours inclus, quel que soit le projet
          </h2>
          <ul data-reveal className="text-[1.1rem] dots">
            {alwaysIncluded.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.5fr]">
            <div className="gap-10 grid lg:top-32 lg:sticky">
              <h2 data-reveal className="t-2">
                Vos questions sur les prix
              </h2>
              <QuoteCard name="Rodolphe Gandonou" />
            </div>
            <FaqList items={pricingFaq} />
          </div>

          {relatedPosts.length > 0 && (
            <div className="gap-10 grid">
              <SectionHeading
                title="Des repères avant de décider"
                text="Les prix et les moyens de paiement au Bénin, en détail."
              />
              <ul className="posts">
                {relatedPosts.map((post) => (
                  <PostRow key={post.slug} post={post} />
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <FinalCta
        title="Parlons de votre budget"
        text="Dites-moi ce que votre logiciel doit faire. Je vous prépare un devis gratuit."
        whatsappLabel="Demander mon devis"
        whatsappMessage="Bonjour Néhémie, j’aimerais un devis pour mon projet."
        secondary={{ href: "/contact", label: "Passer par le formulaire" }}
      />
    </>
  );
}
