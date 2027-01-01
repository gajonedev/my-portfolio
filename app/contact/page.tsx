import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import ContactForm from "../components/ui/ContactForm";
import TitleBlock from "../components/ui/TitleBlock";
import WhatsAppButton from "../components/ui/WhatsAppButton";
import { contactInfo, siteConfig } from "@/data";
import { validService, whatsappMessage } from "@/lib/acquisition";

const url = `${siteConfig.url}/contact`;

export const metadata: Metadata = {
  title: "Contact | Parlons de votre produit",
  description:
    "Un projet de plateforme web ou d’application mobile ? Parlons de votre idée avant de préparer un devis gratuit. Disponible sur WhatsApp.",
  alternates: { canonical: url },
  openGraph: {
    title: "Contactez un développeur web et mobile au Bénin",
    description:
      "Parlez-moi de votre plateforme web ou de votre application mobile. Je vous réponds dans les meilleurs délais pour en discuter.",
    url,
    type: "website",
    locale: "fr_BJ",
  },
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; source?: string }>;
}) {
  const query = await searchParams;
  const selected = validService(
    typeof query.service === "string" ? query.service : undefined,
  );
  const source =
    typeof query.source === "string" &&
    query.source.startsWith("/") &&
    !query.source.startsWith("//")
      ? query.source.split("?")[0].slice(0, 200)
      : undefined;
  return (
    <>
      <PageHeader
        title="Parlons de votre logiciel"
        description="Racontez-moi votre activité et ce que vous aimeriez rendre possible. Nous regarderons ensemble par où commencer."
        piece="contact"
      />
      <section className="leaf leaf-sheet">
        <div className="items-start gap-16 lg:gap-24 grid lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] wrap">
          <ContactForm initialService={selected} initialSource={source} />

          <aside className="gap-10 grid lg:top-32 lg:sticky">
            <div className="justify-items-start gap-5 grid p-7 md:p-9 rounded-(--round) deep">
              <h2 className="t-3">Vous préférez écrire directement ?</h2>
              <p className="text-soft">
                WhatsApp reste le canal le plus rapide pour un premier échange.
              </p>
              <WhatsAppButton message={whatsappMessage(source || "/contact", selected)} />
            </div>
            <TitleBlock
              items={[
                [
                  "Email",
                  <a key="email" href={`mailto:${contactInfo.email}`} className="inline-block py-1 inline-link">
                    {contactInfo.email}
                  </a>,
                ],
                [
                  "Téléphone",
                  <a key="phone" href={`tel:${contactInfo.phoneRaw}`} className="inline-block py-1 inline-link">
                    {contactInfo.phone}
                  </a>,
                ],
                ["Lieu", `${contactInfo.location}, et à distance`],
                ["Réponse", "Sous 24 h"],
              ]}
            />
          </aside>
        </div>
      </section>
    </>
  );
}
