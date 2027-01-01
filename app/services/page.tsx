import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import Button, { MoreLink } from "../components/ui/Button";
import FinalCta from "../components/ui/FinalCta";
import Piece from "../components/ui/Piece";
import QuoteCard from "../components/ui/QuoteCard";
import Rows from "../components/ui/Rows";
import SectionHeading from "../components/ui/SectionHeading";
import { aboutGuarantees, pricingTiers, servicesDetailed, servicesPreview, siteConfig } from "@/data";
import { contactHref } from "@/lib/acquisition";
import { servicePiece } from "@/lib/maquette/pieces";

const url = `${siteConfig.url}/services`;

export const metadata: Metadata = {
  title: "Plateformes Web & Applications Mobiles au Bénin",
  description:
    "Plateformes web, logiciels métier et applications mobiles au Bénin, conçus et développés de bout en bout, du premier échange à la mise en service.",
  alternates: { canonical: url },
  openGraph: {
    title: "Services | Plateformes web et applications mobiles",
    description:
      "Logiciels métier, plateformes web et applications mobiles sur mesure.",
    url,
    type: "website",
    locale: "fr_BJ",
  },
};

const priceOf = (slug?: string) =>
  pricingTiers.find((tier) => tier.serviceSlug === slug)?.priceFrom;

const main = servicesPreview.map(
  (preview) => servicesDetailed.find((service) => service.slug === preview.slug)!,
);
const others = servicesDetailed.filter(
  (service) => !servicesPreview.some((item) => item.slug === service.slug),
);

export default function ServicesPage() {
  return (
    <>
      <PageHeader
        title="Je développe votre logiciel, en entier ou en partie"
        description="Plateformes web, applications mobiles, serveurs, boutiques : je les conçois pour qu’ils fonctionnent ensemble. Nous gardons ce qui est utile à votre équipe et à vos clients."
        piece="services"
      />

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          {main.map((service) => (
            <article key={service.slug} className="spread">
              <div aria-hidden="true" data-reveal className="spread-stand">
                <Piece name={servicePiece(service.slug)} />
              </div>
              <div data-reveal className="gap-6 grid">
                <h2 className="t-2">{service.title}</h2>
                <p className="lead">{service.details}</p>
                <ul className="sm:grid-cols-2 dots">
                  {service.features.map((feature) => (
                    <li key={feature}>{feature}</li>
                  ))}
                </ul>
                <p className="mt-2">
                  <span className="text-soft">à partir de</span>{" "}
                  <span className="t-3">{priceOf(service.slug)}</span>
                </p>
                <div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                  <Button href={contactHref(service.slug, "/services")}>Parler de ce projet</Button>
                  <MoreLink href={`/services/${service.slug}`}>Voir ce service</MoreLink>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="leaf">
        <div className="gap-12 md:gap-16 grid wrap">
          <SectionHeading
            title="Mes autres services"
            text="Lancer un service en ligne, vendre, présenter votre activité ou reprendre une application qui existe déjà."
          />
          <Rows
            items={others.map((service) => ({
              title: service.title,
              description: service.description,
              href: `/services/${service.slug}`,
              aside: priceOf(service.slug) ? `dès ${priceOf(service.slug)}` : "sur devis",
            }))}
          />
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="items-start gap-14 lg:gap-24 grid lg:grid-cols-2 wrap">
          <div data-reveal className="gap-8 grid">
            <h2 className="t-2">Compris dans chaque projet</h2>
            <ul className="text-[1.1rem] dots">
              {aboutGuarantees.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <QuoteCard name="Nassamou Rachad" />
        </div>
      </section>

      <FinalCta
        title="Par où commencer ?"
        text="Expliquez-moi ce que vous voulez rendre possible. Je vous aide à choisir la première version à développer."
        secondary={{ href: "/tarifs", label: "Voir les tarifs" }}
      />
    </>
  );
}
