import type { Metadata } from "next";
import PageHeader from "../components/PageHeader";
import BlogList from "../components/ui/BlogList";
import FinalCta from "../components/ui/FinalCta";
import { siteConfig } from "@/data";
import { getAllPosts } from "@/lib/blog";

const url = `${siteConfig.url}/blog`;

export const metadata: Metadata = {
  title: "Blog | Web, Mobile & activités en ligne au Bénin",
  description:
    "Conseils concrets sur le web, le mobile, le paiement Mobile Money et le digital pour les entreprises au Bénin et en Afrique de l’Ouest.",
  alternates: { canonical: url },
  openGraph: {
    title: "Blog | Conseils web et mobile au Bénin",
    description:
      "Conseils concrets sur le web, le mobile, le paiement Mobile Money et le digital pour les entreprises au Bénin.",
    url,
    type: "website",
    locale: "fr_BJ",
  },
};

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <>
      <PageHeader
        title="Notes et conseils"
        description="Pour préparer votre projet, choisir une solution et comprendre ce que vous financez."
        piece="blog"
      />
      <section className="leaf leaf-sheet">
        <div className="wrap">
          <BlogList posts={posts} />
        </div>
      </section>
      <FinalCta
        title="Et dans votre situation ?"
        text="Vous voulez appliquer ces conseils à votre projet ? Parlons-en."
      />
    </>
  );
}
