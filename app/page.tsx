import { pricingTiers, servicesDetailed } from "@/data";
import Boards from "./components/home/Boards";
import Intro from "./components/home/Intro";
import Method from "./components/home/Method";
import ServiceShelf, { type ShelfItem } from "./components/home/ServiceShelf";
import Story from "./components/home/Story";
import Voices from "./components/home/Voices";
import { MoreLink } from "./components/ui/Button";
import FinalCta from "./components/ui/FinalCta";
import SectionHeading from "./components/ui/SectionHeading";
import "./home.css";

const ORDER = [
  "creation-application-web",
  "creation-application-mobile",
  "creation-saas-dashboard",
  "creation-ecommerce",
  "backend-api",
  "creation-site-vitrine",
  "audit-optimisation",
];

const shelf: ShelfItem[] = ORDER.flatMap((slug) => {
  const service = servicesDetailed.find((item) => item.slug === slug);
  if (!service) return [];
  return {
    slug,
    title: service.title,
    text: service.description,
    price: pricingTiers.find((tier) => tier.serviceSlug === slug)?.priceFrom,
  };
});

// One solution told from end to end over the maquette, then the proof.
export default function Home() {
  return (
    <>
      <Intro />
      <Story />
      <Boards />

      <section className="leaf">
        <div className="gap-14 md:gap-20 grid wrap">
          <SectionHeading
            title="Ce que je peux développer pour vous"
            text="Un logiciel complet, ou la partie qui manque au vôtre."
            action={<MoreLink href="/tarifs">Voir les tarifs</MoreLink>}
          />
          <ServiceShelf items={shelf} />
        </div>
      </section>

      <section className="leaf deep">
        <div className="gap-14 md:gap-20 grid wrap">
          <SectionHeading
            title="Ils ont travaillé avec moi"
            text="Des clients et des collaborateurs racontent."
          />
          <Voices />
        </div>
      </section>

      <Method />

      <FinalCta
        title="Parlez-moi du logiciel qu’il vous faut"
        text="Décrivez-moi votre activité et ce qui vous manque, même si tout n’est pas encore défini. Je vous réponds sous 24 h."
        whatsappLabel="M’écrire sur WhatsApp"
      />
    </>
  );
}
