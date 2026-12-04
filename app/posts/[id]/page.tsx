import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { absoluteUrl, assetUrl, getAllPosts, getPost, postPath } from "@/lib/posts";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() { return (await getAllPosts()).map((post) => ({ id: post.id })); }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost((await params).id);
  if (!post) return {};
  const allPosts = await getAllPosts();
  const translation = allPosts.find((candidate) => candidate.translationKey === post.translationKey && candidate.locale !== post.locale);
  const defaultPost = allPosts.find((candidate) => candidate.translationKey === post.translationKey && candidate.locale === "en") ?? post;
  const url = postPath(post);
  return { title: post.title, description: post.description, keywords: post.tags, authors: [{ name: post.author }], alternates: { canonical: url, languages: translation ? { [post.locale]: url, [translation.locale]: postPath(translation), "x-default": postPath(defaultPost) } : undefined }, openGraph: { type: "article", locale: post.locale === "fa" ? "fa_IR" : "en_US", alternateLocale: translation ? [post.locale === "fa" ? "en_US" : "fa_IR"] : undefined, title: post.title, description: post.description, url, publishedTime: post.date, authors: [post.author], tags: post.tags, images: post.cover ? [{ url: assetUrl(post.cover)!, alt: post.title }] : [] }, twitter: { card: "summary_large_image", title: post.title, description: post.description, images: post.cover ? [{ url: assetUrl(post.cover)!, alt: post.title }] : [] }, robots: { index: true, follow: true, "max-image-preview": "large" } };
}

export default async function PostPage({ params }: Props) {
  const post = await getPost((await params).id);
  if (!post) notFound();
  const isPersian = post.locale === "fa";
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description, datePublished: post.date, mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(postPath(post)) }, inLanguage: post.locale === "fa" ? "fa-IR" : "en-US", articleSection: post.category, keywords: post.tags, wordCount: post.content.trim().split(/\s+/).filter(Boolean).length, isAccessibleForFree: true, author: { "@type": "Person", name: post.author, url: absoluteUrl("/") }, publisher: { "@type": "Person", name: "Mobin Karam", url: absoluteUrl("/") }, ...(post.cover ? { image: [assetUrl(post.cover)] } : {}) };
  return <main className="article-shell" lang={isPersian ? "fa-IR" : "en"} dir={isPersian ? "rtl" : "ltr"}><Link className="back-link" href="/">{isPersian ? "همه نوشته‌ها ←" : "← All writing"}</Link><article><header className="article-header"><p className="post-meta"><time dateTime={post.date}>{new Intl.DateTimeFormat(isPersian ? "fa-IR" : "en", { dateStyle: "long" }).format(new Date(`${post.date}T12:00:00Z`))}</time><span>•</span><span>{post.readingTime ? isPersian ? `${post.readingTime} دقیقه مطالعه` : `${post.readingTime} min read` : post.category}</span></p><h1>{post.title}</h1><p className="article-dek">{post.description}</p><p className="byline">{isPersian ? `نویسنده: ${post.author}` : `By ${post.author}`}</p></header><div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ img: ({ src, alt }) => <img src={typeof src === "string" ? assetUrl(src) ?? src : undefined} alt={alt ?? ""} /> }}>{post.content}</ReactMarkdown></div></article><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /></main>;
}
