import type { Metadata } from "next";
import { LoadMorePosts } from "@/components/load-more-posts";
import { getAllPosts, postPath, serializePost } from "@/lib/posts";

const homeDescription = "Mobin Karam writes about full-stack web development and building useful products. Explore the work and connect about projects or technical cofounder ideas.";

export const metadata: Metadata = {
  title: "Software Engineering & Product Building",
  description: homeDescription,
  keywords: [
    "Mobin Karam",
    "software engineer",
    "full-stack developer",
    "Next.js developer",
    "React developer",
    "web application development",
    "product development",
    "technical cofounder",
    "مبین کرم",
    "مهندس نرم‌افزار",
    "توسعه‌دهنده فول‌استک",
    "طراحی و توسعه وب",
    "توسعه محصول",
    "هم‌بنیان‌گذار فنی",
  ],
  openGraph: { type: "website", locale: "en_US", url: "/", siteName: "Mobin Karam", title: "Software Engineering & Product Building | Mobin Karam", description: homeDescription },
  twitter: { card: "summary_large_image", title: "Software Engineering & Product Building | Mobin Karam", description: homeDescription },
};

export default async function HomePage() {
  const posts = await getAllPosts();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Blog",
    name: "Blog | Mobin Karam",
    description: "Writing about software engineering, full-stack web development, and product building.",
    url: "/",
    blogPost: posts
      .slice(0, 10)
      .map((post) => ({
        "@type": "BlogPosting",
        headline: post.title,
        datePublished: post.date,
        description: post.description,
        url: postPath(post),
      })),
  };
  return (
    <main className="page-shell">
      <section className="intro visually-hidden" aria-labelledby="page-title">
        <p className="eyebrow">MOBIN KARAM · THE JOURNAL</p>
        <h1 id="page-title">Software engineering and product building</h1>
        <p>Notes on full-stack web development, useful products, and the decisions behind them. Contact Mobin Karam about projects or technical cofounder ideas.</p>
        <p lang="fa" dir="rtl">یادداشت‌های مبین کرم درباره مهندسی نرم‌افزار، توسعه وب و ساخت محصول. برای همکاری در پروژه یا گفت‌وگو درباره هم‌بنیان‌گذاری فنی با مبین کرم در تماس باشید.</p>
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
