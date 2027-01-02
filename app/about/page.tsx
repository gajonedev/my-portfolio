import type { Metadata } from "next";
import Link from "next/link";
import Voices from "../components/home/Voices";
import FinalCta from "../components/ui/FinalCta";
import Portrait from "../components/ui/Portrait";
import Rise from "../components/ui/Rise";
import Rows from "../components/ui/Rows";
import SectionHeading from "../components/ui/SectionHeading";
import { aboutStats, projects, siteConfig, skills, values } from "@/data";
import "../home.css";

const url = `${siteConfig.url}/about`;

export const metadata: Metadata = {
  title: "À propos | Développeur de logiciels à Cotonou",
  description:
    "Néhémie Gandonou, développeur de logiciels indépendant à Cotonou, web et mobile. Je conçois et je développe vos logiciels de bout en bout. Faisons connaissance.",
  alternates: { canonical: url },
  openGraph: {
    title: "À propos de Néhémie Gandonou, développeur de logiciels",
    description:
      "Développeur de logiciels à Cotonou : plateformes web, outils de gestion et applications mobiles, conçus et développés de bout en bout.",
    url,
    type: "profile",
    locale: "fr_BJ",
  },
};

const timeline = Object.entries(
  projects.reduce<Record<string, typeof projects>>((years, project) => {
    const year = project.year || "Autres";
    (years[year] ||= []).push(project);
    return years;
  }, {}),
).sort(([a], [b]) => b.localeCompare(a));

export default function AboutPage() {
  return (
    <>
      <div className="opening">
        <div className="items-end gap-x-24 gap-y-12 grid lg:grid-cols-[1.35fr_1fr] wrap">
          <div className="gap-7 grid lg:pb-16">
            <h1 className="t-1">
              <Rise text="Développeur de logiciels à Cotonou" />
            </h1>
            <p className="max-w-xl lead">
              Je suis Néhémie Gandonou. Derrière un logiciel, il y a des écrans, des règles, des
              données et surtout des personnes : mon travail est de relier tout cela.
            </p>
          </div>
          <Portrait
            sizes="(min-width: 64rem) 30rem, 88vw"
            className="max-lg:max-w-88 lg:-mb-28 lg:z-10"
          />
        </div>
      </div>

      <section className="leaf leaf-sheet">
        <div className="gap-16 md:gap-24 grid lg:pt-20 wrap">
          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.35fr]">
            <h2 data-reveal className="t-2">
              Des outils pour des entreprises, des formateurs et des associations
            </h2>
            <div data-reveal className="prose">
              <p>
                Pour AgroConnect, j’ai conçu une place de marché de produits frais, avec son
                application mobile, son espace de gestion et le serveur qui les relie. Pour des
                formateurs, j’ai créé des plateformes de cours et d’inscription avec paiement
                Mobile Money. Pour le Gospel Activists International Network, j’ai réalisé un site en
                français et en anglais.
              </p>
              <p>
                Ce qui m’intéresse, c’est ce que le logiciel va rendre possible : gérer des
                inscriptions, suivre une activité, recevoir des commandes. Je pars de ces usages
                pour décider des écrans et de ce qui doit se passer derrière.
              </p>
              <p>
                Vous échangez directement avec moi, sur place ou à distance. Si votre besoin dépasse
                ce que je peux prendre en charge, je vous le dis.
              </p>
            </div>
          </div>

          <dl className="gap-y-8 grid sm:grid-cols-3">
            {aboutStats.map((stat) => (
              <div key={stat.label} data-reveal className="flex flex-col-reverse justify-end gap-2 py-6 border-t">
                <dt className="text-soft">{stat.label}</dt>
                <dd className="t-1">{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="leaf">
        <div className="gap-12 md:gap-16 grid wrap">
          <SectionHeading title="Ma façon de travailler" />
          <Rows items={values} />
        </div>
      </section>

      <section className="leaf deep">
        <div className="gap-14 md:gap-20 grid wrap">
          <SectionHeading title="Ce qu’ils disent de notre travail" />
          <Voices />
        </div>
      </section>

      <section className="leaf leaf-sheet">
        <div className="gap-20 md:gap-28 grid wrap">
          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.5fr]">
            <div data-reveal className="gap-5 grid lg:top-32 lg:sticky">
              <h2 className="t-2">Ce que j’ai développé, année après année</h2>
              <p className="text-soft">
                Pour des clients, ou pour explorer une idée.
              </p>
            </div>
            <ol className="years">
              {timeline.map(([year, items]) => (
                <li key={year} data-reveal>
                  <p className="t-3">{year}</p>
                  <ul className="gap-3 grid">
                    {items.map((project) => (
                      <li key={project.slug} className="flex flex-wrap items-baseline gap-x-4">
                        <Link href={`/projects/${project.slug}`} className="t-4 inline-link">
                          {project.name}
                        </Link>
                        <span className="text-soft">{project.sector.split("•")[0].trim()}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </div>

          <div className="items-start gap-12 lg:gap-24 grid lg:grid-cols-[1fr_1.5fr]">
            <div data-reveal className="gap-5 grid">
              <h2 className="t-2">Mes outils</h2>
              <p className="text-soft">
                Des technologies répandues : votre logiciel peut être repris par une autre équipe.
              </p>
            </div>
            <dl data-reveal className="block">
              {skills.map((category) => (
                <div key={category.name}>
                  <dt>{category.name}</dt>
                  <dd>{category.items.join(", ")}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <FinalCta
        title="Et si nous parlions du vôtre ?"
        text="Racontez-moi votre projet. Voyons comment je peux vous accompagner."
        secondary={{ href: "/projects", label: "Voir mes projets" }}
      />
    </>
  );
}
