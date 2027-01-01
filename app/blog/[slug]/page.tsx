import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import PageHeader from "../../components/PageHeader";
import { PostRow } from "../../components/ui/BlogList";
import { MoreLink } from "../../components/ui/Button";
import FinalCta from "../../components/ui/FinalCta";
import SectionHeading from "../../components/ui/SectionHeading";
import TableOfContents from "../../components/ui/TableOfContents";
import { siteConfig } from "@/data";
import { getAllPosts, getAllSlugs, getPostBySlug } from "@/lib/blog";
import { serializeJsonLd } from "@/lib/seo";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = getAllSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.summary,
    keywords: post.tags,
    authors: [{ name: post.author }],
    alternates: { canonical: `${siteConfig.url}/blog/${slug}` },
    openGraph: {
      title: post.title,
      description: post.summary,
      type: "article",
      url: `${siteConfig.url}/blog/${slug}`,
      modifiedTime: post.updated || post.date,
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.summary,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const allPosts = getAllPosts();
  const relatedPosts = allPosts
    .filter((candidate) => candidate.slug !== slug)
    .map((candidate) => ({
      ...candidate,
      relevance:
        (candidate.category === post.category ? 3 : 0) +
        candidate.tags.filter((tag) => post.tags.includes(tag)).length,
    }))
    .sort(
      (a, b) =>
        b.relevance - a.relevance ||
        new Date(b.date).getTime() - new Date(a.date).getTime(),
    )
    .slice(0, 2);

  const formattedDate = new Date(post.date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    author: {
      "@type": "Person",
      name: post.author,
      url: siteConfig.url,
    },
    datePublished: post.date,
    dateModified: post.updated || post.date,
    publisher: {
      "@type": "Person",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${siteConfig.url}/blog/${slug}`,
    },
    keywords: post.tags.join(", "),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />

      <PageHeader
        title={post.title}
        description={post.summary}
        breadcrumbs={[
          { label: "Accueil", href: "/" },
          { label: "Blog", href: "/blog" },
          { label: post.category },
        ]}
      >
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 mt-2 text-soft">
          <span className="flex items-center gap-3 text-ink">
            <Image
              src="/portrait.webp"
              alt=""
              width={96}
              height={144}
              className="rounded-full w-11 h-11 object-cover object-[50%_12%]"
            />
            {post.author}
          </span>
          <time dateTime={post.date}>{formattedDate}</time>
          <span>{post.readTime} de lecture</span>
        </div>
      </PageHeader>

      <section className="leaf leaf-sheet">
        <div className="items-start gap-14 lg:gap-24 grid lg:grid-cols-[minmax(0,44rem)_minmax(0,18rem)] lg:justify-between wrap">
          <article className="min-w-0 prose" dangerouslySetInnerHTML={{ __html: post.content }} />

          <aside className="gap-10 grid lg:top-28 lg:sticky">
            <div className="max-lg:hidden">
              <TableOfContents headings={post.headings} />
            </div>
            <div className="gap-3 grid pt-6 border-t">
              <p className="t-4">Partager</p>
              <p className="flex gap-6">
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(`${siteConfig.url}/blog/${slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  X
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`${siteConfig.url}/blog/${slug}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-link"
                >
                  LinkedIn
                </a>
              </p>
            </div>
            {post.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <li key={tag} className="tag">
                    {tag}
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>

      {relatedPosts.length > 0 && (
        <section className="leaf">
          <div className="gap-10 grid wrap">
            <SectionHeading
              title="À lire ensuite"
              action={<MoreLink href="/blog">Tous les articles</MoreLink>}
            />
            <ul className="posts">
              {relatedPosts.map((related) => (
                <PostRow key={related.slug} post={related} />
              ))}
            </ul>
          </div>
        </section>
      )}

      <FinalCta
        title="Vous préparez un projet ?"
        text="Dites-moi ce que vous aimeriez développer et les questions que vous vous posez. Nous regarderons ensemble par où commencer."
      />
    </>
  );
}
