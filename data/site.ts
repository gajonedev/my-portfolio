// Informations principales du site et du propriétaire

export const siteConfig = {
  name: "Néhémie Gandonou",
  shortName: "gajone",
  title: "Développeur de logiciels",
  description:
    "Développeur de logiciels indépendant à Cotonou, je conçois et je développe vos logiciels de bout en bout : plateformes web, outils de gestion et applications mobiles.",
  url: "https://gajone.dev",
  updatedAt: "2027-01-01",
  locale: "fr_BJ",
  language: "fr",
} as const;

export const contactInfo = {
  email: "gajonedev@gmail.com",
  phone: "+229 01 46 89 73 22",
  phoneRaw: "+2290146897322",
  whatsapp: "2290146897322",
  location: "Cotonou, Bénin",
  availability: "À Cotonou et à distance",
  responseTime: "Je vous réponds sous 24h pour discuter de votre idée.",
  averageDelivery:
    "Nous fixons les dates de livraison ensemble, selon les fonctionnalités à réaliser.",
} as const;

// Lien WhatsApp pré-rempli — CTA à faible friction (convertit mieux qu'un formulaire ici)
const DEFAULT_WHATSAPP_MESSAGE =
  "Bonjour Néhémie, j’ai un projet de plateforme web ou d’application mobile et j’aimerais en discuter avec vous.";

export const whatsappUrl = (message: string = DEFAULT_WHATSAPP_MESSAGE) =>
  `https://wa.me/${contactInfo.whatsapp}?text=${encodeURIComponent(message)}`;

export const socialLinks = [
  {
    name: "GitHub",
    href: "https://github.com/gajonedev",
    username: "gajonedev",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/in/gajonedev",
    username: "gajonedev",
  },
  {
    name: "Twitter",
    href: "https://twitter.com/gajonedev",
    username: "@gajonedev",
  },
] as const;

export const aboutStats = [
  {
    label: "Projets livrés",
    value: "15+",
  },
  {
    label: "Clients accompagnés",
    value: "8+",
  },
  {
    label: "Années d’expérience",
    value: "4+",
  },
] as const;

// Engagements concrets, tous vérifiables dans la façon de travailler.
export const aboutGuarantees = [
  "Je vous prépare un devis gratuit après notre échange",
  "Avant de commencer, vous savez ce que je développe, combien cela coûte et quand je le livre",
  "Vous savez dès le devis quel code et quels accès vous récupérez à la livraison",
  "Je vous accompagne pour prendre en main votre logiciel",
] as const;
