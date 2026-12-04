import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { assetUrl, getAllPosts, getPost } from "@/lib/posts";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() { return (await getAllPosts()).map((post) => ({ id: post.id })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).id);
  if (!post) return {};
  const url = `/posts/${encodeURIComponent(post.id)}`;
  return { title: post.title, description: post.description, alternates: { canonical: url }, openGraph: { type: "article", title: post.title, description: post.description, url, publishedTime: post.date, authors: [post.author], images: post.cover ? [{ url: assetUrl(post.cover)! }] : [] }, twitter: { card: "summary_large_image", title: post.title, description: post.description, images: post.cover ? [assetUrl(post.cover)!] : [] } };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).id);
  if (!post) notFound();
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description, datePublished: post.date, dateModified: post.date, author: { "@type": "Person", name: post.author }, mainEntityOfPage: { "@type": "WebPage", "@id": `/posts/${post.id}` }, keywords: post.tags.join(", ") };
  return <main className="article-shell"><Link className="back-link" href="/">← All writing</Link><article dir={post.locale === "fa" ? "rtl" : "ltr"}><header className="article-header"><p className="post-meta"><time dateTime={post.date}>{new Intl.DateTimeFormat(post.locale === "fa" ? "fa-IR" : "en", { dateStyle: "long" }).format(new Date(`${post.date}T12:00:00Z`))}</time><span>•</span><span>{post.readingTime ? `${post.readingTime} min read` : post.category}</span></p><h1>{post.title}</h1><p className="article-dek">{post.description}</p><p className="byline">By {post.author}</p></header><div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: ({ src, alt }) => <img src={assetUrl(src) ?? src} alt={alt ?? ""} /> }}>{post.content}</ReactMarkdown></div></article><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /></main>;
}
