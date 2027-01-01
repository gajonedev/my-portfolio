// Récit de la page d’accueil : une solution, de bout en bout.
// Chaque étape correspond à un cadrage de la maquette (lib/maquette/shots.ts)
// et s’appuie sur un projet réel : ne rien y écrire que le projet ne montre pas.

export interface StoryStep {
  title: string;
  text: string;
  /** Exemple tiré d’un projet, avec un lien vers son étude de cas. */
  proof: { slug: string; name: string; text: string };
}

export const story: StoryStep[] = [
  {
    title: "Tout part de votre activité",
    text: "Je regarde d’abord comment vous travaillez : qui fait quoi, où l’information se perd, ce qui vous prend du temps. Le plan du logiciel vient de là.",
    proof: {
      slug: "archiform",
      name: "ArchiForm",
      text: "Le besoin de départ : inscrire et faire payer les apprenants, sans envoyer les ressources à la main à chacun.",
    },
  },
  {
    title: "Un espace pour chaque personne",
    text: "Vos clients, vos équipes et vous n’avez pas les mêmes gestes. Je dessine pour chacun les écrans dont il a besoin, sur téléphone comme sur ordinateur.",
    proof: {
      slug: "agrifresh",
      name: "AgriFresh",
      text: "Le client commande, le producteur prépare, le livreur suit sa tournée, et l’équipe administre la plateforme depuis le web.",
    },
  },
  {
    title: "Un moteur qui applique vos règles",
    text: "Derrière les écrans, je développe ce qui vérifie, calcule et enchaîne : les paiements, les droits d’accès, les messages, les décisions automatiques.",
    proof: {
      slug: "miss-mister-enset",
      name: "Miss & Mister ENSET",
      text: "Chaque vote est relié à un paiement confirmé, et un même paiement ne compte qu’une seule fois.",
    },
  },
  {
    title: "Des données qui restent justes",
    text: "Une connexion coupée, une notification reçue deux fois, une saisie à corriger : je prévois ces situations dès le plan, pour que vos chiffres restent fiables.",
    proof: {
      slug: "afcom",
      name: "AfCom",
      text: "Le commerçant enregistre ses ventes sans réseau. Le téléphone les garde, puis les synchronise au retour de la connexion.",
    },
  },
  {
    title: "Une ouverture, puis la suite",
    text: "Je mets le logiciel en ligne et je vous montre comment l’utiliser. Il est documenté : il peut grandir avec moi ou avec une autre équipe.",
    proof: {
      slug: "gain",
      name: "GAIN",
      text: "Le site du réseau est en ligne en français et en anglais, avec ses formulaires de contact et de prière.",
    },
  },
];
