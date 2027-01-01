// Compétences et valeurs

export interface SkillCategory {
  name: string;
  items: string[];
}

export interface Value {
  title: string;
  description: string;
}

export const skills: SkillCategory[] = [
  {
    name: "Mobile",
    items: ["Flutter", "Dart", "PWA", "App / Play Store"],
  },
  {
    name: "Web",
    items: ["React", "Next.js", "TypeScript", "TailwindCSS"],
  },
  {
    name: "Backend",
    items: ["Node.js", "Express", "Prisma", "PostgreSQL", "Supabase"],
  },
  {
    name: "CMS Headless",
    items: ["Sanity", "Strapi", "Payload"],
  },
];

export const values: Value[] = [
  {
    title: "Je prépare le plan avant de développer",
    description:
      "Les personnes, les règles, les données, les outils à relier : je mets tout à plat avec vous. Vous savez ce que je vais développer, et dans quel ordre.",
  },
  {
    title: "Je pars du terrain",
    description:
      "Je tiens compte des téléphones, des connexions et des habitudes des personnes qui utiliseront votre logiciel.",
  },
  {
    title: "Je vous montre l’avancement",
    description:
      "Vous essayez les fonctionnalités au fil du développement et vous me dites ce qui vous convient ou ce qui doit changer.",
  },
  {
    title: "Je prépare la suite",
    description:
      "J’organise le code et sa documentation pour que votre logiciel puisse évoluer, avec moi ou avec une autre équipe.",
  },
];

export const processSteps = [
  {
    title: "Nous parlons de votre besoin",
    description:
      "Vous m’expliquez votre activité, vos utilisateurs et ce qui vous manque aujourd’hui. Je vous aide à choisir ce qui compte pour la première version.",
  },
  {
    title: "Je prépare le plan",
    description:
      "Les écrans, les règles, les outils à relier, le budget et le calendrier. Nous l’ajustons ensemble avant le développement.",
  },
  {
    title: "Je développe le logiciel",
    description:
      "Vous essayez les fonctionnalités au fil de l’avancement. Vos retours me permettent de corriger ce qui doit l’être.",
  },
  {
    title: "Nous ouvrons au public",
    description:
      "Je m’occupe de la mise en ligne et je vous explique comment utiliser l’outil. Nous convenons aussi du suivi après la livraison.",
  },
];
