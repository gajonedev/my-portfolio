// Still images of the maquette's pieces, rendered by scripts/maquette/stills.mjs
// into public/maquette/<name>-{day,night}.webp.

export type PieceName =
  | "plateforme"
  | "mobile"
  | "boutique"
  | "saas"
  | "serveur"
  | "vitrine"
  | "audit"
  | "services"
  | "tarifs"
  | "projets"
  | "blog"
  | "contact"
  | "benin"
  | "ville"
  | "expertise"
  | "perdu"
  | "comptoir"
  | "villa"
  | "formation"
  | "factures"
  | "budget"
  | "capteurs"
  | "reseau";

const services: Record<string, PieceName> = {
  "creation-application-web": "plateforme",
  "creation-application-mobile": "mobile",
  "creation-ecommerce": "boutique",
  "creation-saas-dashboard": "saas",
  "backend-api": "serveur",
  "creation-site-vitrine": "vitrine",
  "audit-optimisation": "audit",
};
export const servicePiece = (slug?: string): PieceName => services[slug ?? ""] ?? "services";

const projects: Record<string, PieceName> = {
  afcom: "comptoir",
  smartvilla: "villa",
  archiform: "formation",
  afreel: "factures",
  fintech: "budget",
  iveges: "capteurs",
  gain: "reseau",
};
/** Cover of a project that has no screenshots. */
export const projectPiece = (slug: string): PieceName => projects[slug] ?? "projets";
