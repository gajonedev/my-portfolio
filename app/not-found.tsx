import type { Metadata } from "next";
import Button, { MoreLink } from "./components/ui/Button";
import Piece from "./components/ui/Piece";
import Rise from "./components/ui/Rise";

export const metadata: Metadata = {
  title: "Page introuvable",
  robots: { index: false },
};

const shortcuts = [
  { href: "/projects", label: "Mes projets" },
  { href: "/services", label: "Mes services" },
  { href: "/tarifs", label: "Les tarifs" },
  { href: "/blog", label: "Le blog" },
];

// The road is broken and the ball waits below.
export default function NotFound() {
  return (
    <div className="opening">
      <div className="items-center gap-x-20 gap-y-6 grid lg:grid-cols-2 pb-12 min-h-[78svh] wrap">
        <div aria-hidden="true" className="mx-auto w-full max-w-md lg:max-w-none lg:order-2">
          <Piece name="perdu" eager />
        </div>
        <div className="justify-items-start gap-7 grid">
          <h1 className="t-1">
            <Rise text="La route s’arrête ici" />
          </h1>
          <p className="max-w-lg lead">
            Cette page n’existe pas ou a changé d’adresse. Repartez de l’accueil, ou allez
            directement à ce qui vous intéresse.
          </p>
          <Button href="/">Revenir à l’accueil</Button>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {shortcuts.map((shortcut) => (
              <li key={shortcut.href}>
                <MoreLink href={shortcut.href}>{shortcut.label}</MoreLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
