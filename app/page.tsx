import type { Metadata } from "next";
import { LoadMorePosts } from "@/components/load-more-posts";
import { getAllPosts, serializePost } from "@/lib/posts";

export const metadata: Metadata = {
  title: "Notes on software and projects",
  description:
    "Latest writing by Mobin Karam on software engineering, products, and projects.",
};

export default async function HomePage() {
  const posts = await getAllPosts();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Mobin Karam — Notes",
    description: "Writing on software, projects, and technology.",
    url: "/",
    blogPost: posts
      .slice(0, 10)
      .map((post) => ({
        "@type": "BlogPosting",
        headline: post.title,
        datePublished: post.date,
        description: post.description,
        url: `/posts/${post.id}`,
      })),
  };
  return (
    <main className="page-shell">
      <section className="intro visually-hidden" aria-labelledby="page-title">
        <p className="eyebrow">THE JOURNAL</p>
        <h1 id="page-title">
          Ideas, systems,
          <br />
          and the work between.
        </h1>
        <p>
          A growing collection of practical notes on software, products, and the
          process of making them.
        </p>
      </section>
      <section aria-label="Latest articles">
        <div className="section-heading">
          <p>Latest writing</p>
          <span>
            {posts.length} {posts.length === 1 ? "article" : "articles"}
          </span>
        </div>
        <LoadMorePosts
          initialPosts={posts.slice(0, 10).map(serializePost)}
          total={posts.length}
        />
      </section>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </main>
  );
}
