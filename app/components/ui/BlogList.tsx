"use client";

import { useState } from "react";
import Link from "next/link";
import type { BlogPostMeta } from "@/lib/blog";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

export function PostRow({ post }: { post: BlogPostMeta }) {
  return (
    <li className="post">
      <p className="post-meta note">
        <span>{post.category}</span>
        <span>{formatDate(post.date)}</span>
        <span>{post.readTime} de lecture</span>
      </p>
      <div className="gap-2 grid">
        <h3 className="t-3">
          <Link href={`/blog/${post.slug}`} className="tile-link">
            {post.title}
          </Link>
        </h3>
        <p className="max-w-2xl text-soft">{post.summary}</p>
      </div>
    </li>
  );
}

// Latest post in large, category filters, then one line per post.
export default function BlogList({ posts }: { posts: BlogPostMeta[] }) {
  const categories = Array.from(new Set(posts.map((post) => post.category)));
  const [active, setActive] = useState<string | null>(null);
  const [latest, ...others] = posts;
  const list = active ? posts.filter((post) => post.category === active) : others;

  return (
    <div className="gap-12 md:gap-16 grid">
      {latest && (
        <article className="post-latest deep">
          <p className="post-meta note">
            <span>{latest.category}</span>
            <span>{formatDate(latest.date)}</span>
            <span>{latest.readTime} de lecture</span>
          </p>
          <h2 className="t-2">
            <Link href={`/blog/${latest.slug}`} className="tile-link">
              {latest.title}
            </Link>
          </h2>
          <div className="justify-items-start content-end gap-5 grid">
            <p className="lead">{latest.summary}</p>
            <span aria-hidden="true" className="more">
              Lire l’article
            </span>
          </div>
        </article>
      )}

      <div>
        <div role="group" aria-label="Filtrer par catégorie" className="flex flex-wrap gap-2 mb-8">
          {[null, ...categories].map((category) => (
            <button
              key={category ?? "all"}
              type="button"
              aria-pressed={active === category}
              onClick={() => setActive(category)}
              className="filter"
            >
              {category ?? "Tous les articles"}
            </button>
          ))}
        </div>
        <ul className="posts">
          {list.map((post) => (
            <PostRow key={post.slug} post={post} />
          ))}
        </ul>
      </div>
    </div>
  );
}
