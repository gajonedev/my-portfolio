<div align="center">

# gajone, le portfolio de Néhémie Gandonou

**Des logiciels conçus et développés de bout en bout.**

Mon site : je suis Néhémie Gandonou, développeur de logiciels
indépendant, web et mobile, à Cotonou, au Bénin.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![WebGL 2](https://img.shields.io/badge/WebGL-2-2E1F3B)](#-la-maquette-3d)
[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](#-licence)

[**🌐 Site en ligne →**](https://gajone.dev)

![Aperçu du site](./app/opengraph-image.png)

</div>

---

## ✨ Aperçu

Le site raconte un logiciel comme un architecte présente un bâtiment :
avec une **maquette**. Une route la traverse, des écrans au moteur, des données à
l'ouverture au public, et une bille suit la lecture. Cette bille est le point du logo.

Couleurs du logo : aubergine `#2E1F3B`, abricot `#F09A76`, lilas pâle `#EFEBF5`, blanc.
Titres en Marcellus, textes en Figtree (licence OFL, fichiers dans `app/fonts/`).

Le contenu est en **français** (`fr_BJ`).

---

## 🚀 Fonctionnalités

- **Next.js 16 App Router** : React Server Components, Server Actions, rendu statique.
- **Thèmes clair et sombre** : un seul jeu de variables CSS (`app/styles/tokens.css`),
  avec deux valeurs. Le clair est le thème par défaut. Le choix est gardé dans
  `localStorage` et appliqué avant le premier affichage (`lib/theme.ts`).
- **Entrée animée**, une fois par session : le point du logo trace le G, puis tombe
  sur la route (`lib/intro.ts`).
- **Maquette 3D** sur l'accueil, en WebGL 2 sans bibliothèque ([détails](#-la-maquette-3d)).
  Des images fixes la remplacent sans carte graphique, en économie de données ou
  quand le visiteur a demandé moins d'animations.
- **Formulaire de contact sécurisé** : `react-hook-form` + `zod`, envoi par e-mail
  via **Resend**, et anti-bot multi-couches : honeypot, time-trap, rate-limit par IP,
  et **Cloudflare Turnstile** (vérification serveur _fail-closed_).
- **Blog en Markdown** : contenu dans `content/blog/`, parsé avec `gray-matter` + `remark`.
- **SEO** : métadonnées par page, `sitemap.xml`, OpenGraph image, page d'atterrissage
  dédiée (`/developpeur-web-benin`).
- **Analytics** : Vercel Analytics + Speed Insights ; événements `whatsapp_click`, `contact_click`, `contact_success` sans contenu personnel du formulaire.
- **Accessibilité** : navigation au clavier, contrastes AA, respect de `prefers-reduced-motion`.

---

## 🧱 Stack technique

| Domaine        | Technologies                                                                                             |
| -------------- | -------------------------------------------------------------------------------------------------------- |
| Framework      | [Next.js 16](https://nextjs.org) (App Router), [React 19](https://react.dev)                             |
| Langage        | [TypeScript 5](https://www.typescriptlang.org)                                                           |
| Styles         | [Tailwind CSS 4](https://tailwindcss.com) (`@theme`, tokens CSS)                                         |
| Animations     | CSS, View Transitions et WebGL 2, sans bibliothèque                                                      |
| Formulaires    | [react-hook-form](https://react-hook-form.com) + [Zod](https://zod.dev)                                  |
| E-mail         | [Resend](https://resend.com)                                                                             |
| Anti-bot       | [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/)                                   |
| Contenu / Blog | Markdown + [gray-matter](https://github.com/jonschlinkert/gray-matter) + [remark](https://remark.js.org) |
| Icônes         | [lucide-react](https://lucide.dev)                                                                       |
| Analytics      | [@vercel/analytics](https://vercel.com/analytics) + Speed Insights                                       |

---

## 📁 Structure du projet

```
.
├── app/
│   ├── about/                  # Page « À propos »
│   ├── actions/                # Server Actions (envoi du formulaire de contact)
│   ├── blog/                   # Liste + pages d'article ([slug])
│   ├── contact/                # Page contact + formulaire
│   ├── developpeur-web-benin/  # Landing SEO
│   ├── mentions-legales/       # Pages légales
│   ├── politique-confidentialite/
│   ├── projects/               # Projets réalisés
│   ├── services/               # Offres de service
│   ├── components/             # En-tête, pied de page, composants de page
│   │   ├── home/               # Entrée, maquette, récit, projets, services de l'accueil
│   │   ├── landings/           # Pages villes et expertises
│   │   └── ui/                 # Boutons, listes, FAQ, galerie, formulaire…
│   ├── styles/                 # Variables, bases, boutons, en-tête, pages, articles
│   ├── home.css                # Styles propres à l'accueil
│   ├── layout.tsx              # Layout racine + métadonnées
│   ├── opengraph-image.png     # Image de partage
│   └── sitemap.ts              # Génération du sitemap
├── content/blog/               # Articles de blog (Markdown)
├── data/                       # Source de vérité unique (projets, services, skills, SEO…)
├── lib/                        # Thème, entrée, maquette, blog, schéma de contact
├── public/                     # Logos, maquette calculée, captures, portrait
├── scripts/maquette/           # Calcul de la maquette 3D
└── next.config.ts
```

> Les contenus (projets, services, compétences, témoignages, navigation) sont
> centralisés dans `data/` : **une seule source de vérité**, pas de duplication
> entre l'aperçu et les pages détaillées.

---

## 🛠️ Démarrage

### Prérequis

- **Node.js ≥ 20**
- **pnpm** (recommandé — le repo utilise `pnpm-lock.yaml`). `npm` fonctionne aussi.

### Installation

```bash
git clone https://github.com/gajonedev/my-portfolio.git
cd my-portfolio
pnpm install
```

### Variables d'environnement

Copie le fichier d'exemple puis renseigne tes clés :

```bash
cp .env.example .env.local
```

| Variable                         | Rôle                                                      | Requis |
| -------------------------------- | --------------------------------------------------------- | :----: |
| `RESEND_API_KEY`                 | Clé API Resend (envoi des e-mails)                        |   ✅   |
| `CONTACT_FROM_EMAIL`             | Expéditeur (domaine vérifié sur Resend)                   |   ✅   |
| `CONTACT_TO_EMAIL`               | Adresse de réception des messages                         |   ✅   |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Clé publique Cloudflare Turnstile (exposée au navigateur) |   ✅   |
| `TURNSTILE_SECRET_KEY`           | Clé secrète Turnstile (serveur uniquement)                |   ✅   |

> 💡 **Dév local sans configuration** : Cloudflare fournit des clés de test qui
> passent toujours la vérification — voir les valeurs commentées dans
> `.env.example`. Sans `RESEND_API_KEY`, le formulaire valide tout côté client
> mais l'envoi échouera proprement.

### Lancer le projet

```bash
pnpm dev      # serveur de développement → http://localhost:3000
pnpm build    # build de production
pnpm start    # sert le build de production
pnpm lint     # ESLint
pnpm test     # tests du parcours de contact
```

---

## 📨 Formulaire de contact & anti-bot

L'envoi passe par une **Server Action** (`app/actions/contact.ts`) qui applique
les couches suivantes, dans l'ordre :

1. **Honeypot** — un champ caché que seuls les bots remplissent.
2. **Time-trap** — un envoi trop rapide (< 3 s après l'affichage) est rejeté.
3. **Validation Zod** — schéma partagé client/serveur (`lib/contact-schema.ts`).
4. **Rate-limit par IP** — 3 messages / 60 s (en mémoire).
5. **Cloudflare Turnstile** — vérification serveur _fail-closed_ (siteverify).
6. **Resend** — envoi de l'e-mail avec `replyTo` sur l'adresse du visiteur.

---

## 🏛 La maquette 3D

La lumière de la maquette est calculée à l'avance, puis rangée dans des textures : le
navigateur n'a que la caméra et la bille à gérer. La scène pèse environ 340 Ko.

- `lib/maquette/shots.ts` : les cadrages, un par moment du récit.
- `lib/maquette/renderer.ts` : le moteur WebGL 2.
- `app/components/home/Stage.tsx` : le lien avec le défilement, et les images de secours.
- `scripts/maquette/` : la géométrie et le calcul de la lumière, avec
  [son mode d'emploi](./scripts/maquette/README.md).

Ajoutez `?gl=force` à l'adresse pour afficher la scène sans carte graphique.

---

## ✍️ Ajouter un article de blog

Crée un fichier Markdown dans `content/blog/`, avec un frontmatter :

```markdown
---
title: "Titre de l'article"
date: "2026-06-23"
excerpt: "Résumé court affiché dans la liste."
---

Le contenu de l'article en **Markdown** (GitHub Flavored supporté).
```

Le slug correspond au nom du fichier (`mon-article.md` → `/blog/mon-article`).

---

## ☁️ Déploiement

Optimisé pour **[Vercel](https://vercel.com)** :

1. Importe le dépôt sur Vercel.
2. Renseigne les variables d'environnement (cf. tableau ci-dessus).
3. Déploie — Vercel détecte Next.js automatiquement.

Tout hébergeur supportant Next.js 16 convient également.

---

## 🤝 Contribution

Ce dépôt est avant tout mon portfolio personnel, mais vos retours, suggestions et
corrections sont les bienvenus — ouvrez une _issue_ ou une _pull request_.

> ⚠️ Les **contenus** (textes, projets, photo, témoignages) sont les miens.
> Réutilisez librement le **code et l'architecture**, mais remplacez mes contenus
> personnels par les vôtres.

---

## 📄 Licence

Distribué sous licence **MIT**. Voir le fichier [`LICENSE`](./LICENSE).

---

## 👤 Auteur

**Néhémie Gandonou** (gajone)
Développeur de logiciels, web et mobile · Cotonou, Bénin

- 🌐 [gajone.dev](https://gajone.dev)
- 🐙 [github.com/gajonedev](https://github.com/gajonedev)
- 💼 [linkedin.com/in/gajonedev](https://linkedin.com/in/gajonedev)
- ✉️ gajonedev@gmail.com

<div align="center"><sub>Conçu et développé avec soin.</sub></div>


## Captures des projets

Les galeries sont configurées dans `data/projects.ts`, via le tableau `images` de chaque projet.
Un projet dont aucune entrée n’a de `src` montre sa pièce de la maquette ; ajoutez vos fichiers dans `public/projects/<slug>/`
puis renseignez leur chemin public, un texte alternatif et une légende :

```ts
images: [
  { src: "/projects/afcom/ventes.webp", alt: "Écran de saisie d’une vente dans AfCom", caption: "Saisie d’une vente hors ligne" },
  { src: "/projects/afcom/stocks.webp", alt: "Écran des stocks dans AfCom", caption: "Suivi des stocks" },
]
```

Une seule entrée affiche une image ; plusieurs entrées activent le carrousel manuel.
Les galeries sont affichées sur l’accueil, la liste des projets et les études de cas.
Privilégiez des captures compressées, sans données personnelles, avec un cadrage cohérent.

## Parcours de contact

Les CTA d’offre passent `service` et `source` dans l’URL `/contact`.
Le visiteur peut toujours changer le service. La navigation générale utilise la dernière page
consultée dans la session comme contexte lorsque l’URL ne précise pas d’offre.
Les événements Analytics transmettent uniquement le type de service et le chemin d’origine,
jamais le nom, l’email, le message, le budget ou l’échéance.
Le budget et l’échéance sont facultatifs ; le mail reçu inclut leurs libellés et la page d’origine.

Pour les dates SEO, renseignez `updated` dans le frontmatter d’un article modifié et actualisez
`siteConfig.updatedAt` lors d’une modification des autres pages.
