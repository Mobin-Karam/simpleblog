import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { DocumentLocale } from "@/components/document-locale";
import { absoluteUrl, assetUrl, categoryLabel, postPath, type Post } from "@/lib/posts";

function headingId(value: string) {
  return value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
}

function articleContent(content: string, title: string) {
  const lines = content.trimStart().split("\n");
  return lines[0]?.trim() === `# ${title}` ? lines.slice(1).join("\n").trimStart() : content;
}

function getHeadings(content: string) {
  return [...content.matchAll(/^##\s+(.+)$/gm)].map((match) => {
    const title = match[1].replace(/[*_`]/g, "").trim();
    return { title, id: headingId(title) };
  });
}

export function postMetadata(post: Post, allPosts: Post[]): Metadata {
  const translation = allPosts.find((candidate) => candidate.translationKey === post.translationKey && candidate.locale !== post.locale);
  const defaultPost = allPosts.find((candidate) => candidate.translationKey === post.translationKey && candidate.locale === "en") ?? post;
  const url = postPath(post);
  const portrait = absoluteUrl("/mobinkaram.jpeg");
  const images = post.cover
    ? [{ url: assetUrl(post.cover)!, alt: post.title }]
    : [{ url: portrait, width: 400, height: 400, alt: "Mobin Karam (مبین کرم)" }];
  return {
    title: post.title,
    description: post.description,
    keywords: post.tags,
    authors: [{ name: post.author, url: absoluteUrl("/") }],
    alternates: { canonical: url, languages: { [post.locale]: url, ...(translation ? { [translation.locale]: postPath(translation) } : {}), "x-default": postPath(defaultPost) } },
    openGraph: { type: "article", locale: post.locale === "fa" ? "fa_IR" : "en_US", alternateLocale: translation ? [post.locale === "fa" ? "en_US" : "fa_IR"] : undefined, title: post.title, description: post.description, url, publishedTime: post.publishedAt ?? post.date, authors: [post.author], tags: post.tags, images },
    twitter: { card: post.cover ? "summary_large_image" : "summary", title: post.title, description: post.description, images },
    robots: { index: true, follow: true, "max-image-preview": "large" },
  };
}

export function renderPost(post: Post) {
  const isPersian = post.locale === "fa";
  const content = articleContent(post.content, post.title);
  const headings = getHeadings(content);
  const jsonLd = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.description, datePublished: post.publishedAt ?? post.date, mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(postPath(post)) }, inLanguage: post.locale === "fa" ? "fa-IR" : "en-US", articleSection: post.category, keywords: post.tags, wordCount: post.content.trim().split(/\s+/).filter(Boolean).length, isAccessibleForFree: true, author: { "@type": "Person", name: post.author, url: absoluteUrl("/"), image: absoluteUrl("/mobinkaram.jpeg") }, publisher: { "@type": "Person", name: "Mobin Karam", url: absoluteUrl("/") }, ...(post.cover ? { image: [assetUrl(post.cover)] } : {}) };
  return <main className="article-shell" lang={isPersian ? "fa-IR" : "en"} dir={isPersian ? "rtl" : "ltr"}><DocumentLocale locale={post.locale} /><div className="article-topbar"><Link className="back-link" href="/">{isPersian ? "همه نوشته‌ها ←" : "← All writing"}</Link><span>{categoryLabel(post.category, post.locale)}</span></div><div className="article-layout"><article><header className="article-header"><p className="article-kicker">{categoryLabel(post.category, post.locale)}</p><h1>{post.title}</h1><p className="article-dek">{post.description}</p><div className="article-facts"><span>{isPersian ? `نوشتهٔ ${post.author}` : `Written by ${post.author}`}</span><span aria-hidden="true">·</span><time dateTime={post.publishedAt ?? post.date}>{new Intl.DateTimeFormat(isPersian ? "fa-IR" : "en", { dateStyle: "long" }).format(new Date(`${post.date}T12:00:00Z`))}{post.publishedAt && ` · ${new Intl.DateTimeFormat(isPersian ? "fa-IR" : "en", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Tehran" }).format(new Date(post.publishedAt))}`}</time>{post.readingTime && <><span aria-hidden="true">·</span><span>{isPersian ? `${post.readingTime} دقیقه مطالعه` : `${post.readingTime} min read`}</span></>}</div></header><div className="prose"><ReactMarkdown remarkPlugins={[remarkGfm]} components={{ h1: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2>, h2: ({ children }) => <h2 id={headingId(String(children))}>{children}</h2>, img: ({ src, alt }) => <img src={typeof src === "string" ? assetUrl(src) ?? src : undefined} alt={alt ?? ""} /> }}>{content}</ReactMarkdown></div></article>{headings.length > 1 && <aside className="article-toc"><nav aria-label={isPersian ? "فهرست مطالب" : "Table of contents"}><p>{isPersian ? "در این نوشته" : "On this page"}</p><ol>{headings.map((heading) => <li key={heading.id}><a href={`#${heading.id}`}>{heading.title}</a></li>)}</ol></nav></aside>}</div><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} /></main>;
}
