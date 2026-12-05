import matter from "gray-matter";
import { cache } from "react";
import type { Route } from "next";

const OWNER = "Mobin-Karam";
const REPO = "mobinkaram-content";
const BRANCH = "main";
const RAW_BASE = `https://raw.githubusercontent.com/${OWNER}/${REPO}/${BRANCH}`;
const API_BASE = `https://api.github.com/repos/${OWNER}/${REPO}`;
const REVALIDATE_SECONDS = 300;
export const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://mobinkaram.ir").replace(/\/$/, "");

export type Post = {
  id: string;
  title: string;
  description: string;
  date: string;
  publishedAt?: string;
  slug: string;
  translationKey: string;
  tags: string[];
  category: string;
  readingTime?: number;
  author: string;
  locale: "en" | "fa";
  content: string;
  cover?: string;
};

type TreeItem = { path: string; type: "blob" | "tree" };

function headers() {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github+json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function githubFetch(url: string) {
  const response = await fetch(url, {
    headers: headers(),
    next: { revalidate: REVALIDATE_SECONDS },
  });
  if (!response.ok) throw new Error(`Unable to load content (${response.status})`);
  return response;
}

function asString(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

function toPost(path: string, source: string): Post | null {
  const parsed = matter(source);
  const data = parsed.data as Record<string, unknown>;
  if (data.published !== true) return null;
  const locale = path.startsWith("posts/fa/") ? "fa" : "en";
  const fileStem = path.split("/").pop()?.replace(/\.mdx?$/, "") ?? "post";
  const slug = asString(data.slug, fileStem);
  return {
    id: `${locale}--${slug}`,
    title: asString(data.title, fileStem),
    description: asString(data.description),
    date: asString(data.date),
    publishedAt: validPublishedAt(data.publishedAt, asString(data.date)),
    slug,
    translationKey: asString(data.translationKey, `${locale}-${slug}`),
    tags: Array.isArray(data.tags) ? data.tags.filter((tag): tag is string => typeof tag === "string") : [],
    category: asString(data.category, "Writing"),
    readingTime: typeof data.readingTime === "number" ? data.readingTime : undefined,
    author: asString(data.author, "Mobin Karam"),
    locale,
    content: parsed.content,
    cover: asString(data.cover) || undefined,
  };
}

export const getAllPosts = cache(async (): Promise<Post[]> => {
  const tree = (await (await githubFetch(`${API_BASE}/git/trees/${BRANCH}?recursive=1`)).json()) as {
    tree: TreeItem[];
  };
  const paths = tree.tree
    .filter((item) => item.type === "blob" && /^posts\/(en|fa)\/.*\.mdx?$/.test(item.path))
    .map((item) => item.path);
  const posts = await Promise.all(
    paths.map(async (path) => toPost(path, await (await githubFetch(`${RAW_BASE}/${path}`)).text())),
  );
  return posts
    .filter((post): post is Post => post !== null)
    .sort(comparePosts);
});

function validPublishedAt(value: unknown, date: string) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/.test(value) || value.slice(0, 10) !== date || Number.isNaN(Date.parse(value))) return undefined;
  return value;
}

export function comparePosts(a: Pick<Post, "id" | "date" | "publishedAt">, b: Pick<Post, "id" | "date" | "publishedAt">) {
  const byDate = b.date.localeCompare(a.date);
  if (byDate) return byDate;
  const byTime = (b.publishedAt ? Date.parse(b.publishedAt) : -Infinity) - (a.publishedAt ? Date.parse(a.publishedAt) : -Infinity);
  return byTime || a.id.localeCompare(b.id);
}

export async function getPost(id: string) {
  let decodedId = id;
  try {
    decodedId = decodeURIComponent(id);
  } catch {
    // A malformed URL can never identify a post; preserve it for a clean not-found response.
  }
  return (await getAllPosts()).find((post) => post.id === decodedId);
}

export function postRouteParts(post: Pick<Post, "date" | "locale" | "slug" | "title">) {
  const date = new Date(`${post.date}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== post.date) {
    throw new Error(`Invalid post date: ${post.date}`);
  }
  const dateParts = post.locale === "fa"
    ? new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", { calendar: "persian", timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date)
    : new Intl.DateTimeFormat("en-CA", { timeZone: "UTC", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date);
  const part = (type: "year" | "month" | "day") => dateParts.find((item) => item.type === type)?.value ?? "";
  const slugSource = post.locale === "fa" && !/[\u0600-\u06ff]/.test(post.slug) ? post.title : post.slug;
  const slug = slugSource.normalize("NFKC").replace(/[يى]/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, "-").trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
  return { locale: post.locale, year: part("year"), month: part("month").padStart(2, "0"), day: part("day").padStart(2, "0"), slug };
}

export function postPath(post: Pick<Post, "date" | "locale" | "slug" | "title">): Route {
  const { locale, year, month, day, slug } = postRouteParts(post);
  return `/${locale}/blog/${year}/${month}/${day}/${encodeURIComponent(slug)}` as Route;
}

export function absoluteUrl(path: string) {
  return path.startsWith("http") ? path : `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function assetUrl(path?: string) {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return `${RAW_BASE}${path.startsWith("/") ? path : `/${path}`}`;
}

export function serializePost(post: Post) {
  const { content: _content, ...summary } = post;
  return summary;
}

const categoryNames: Record<string, { en: string; fa: string }> = {
  architecture: { en: "Architecture", fa: "معماری نرم‌افزار" },
  "web-development": { en: "Web development", fa: "توسعه وب" },
  devops: { en: "DevOps", fa: "دواپس" },
  islam: { en: "Islam", fa: "اسلام" },
  moshaver: { en: "Moshaver", fa: "مشاور" },
  projects: { en: "Projects", fa: "پروژه‌ها" },
};

export function categoryLabel(category: string, locale: Post["locale"]) {
  return categoryNames[category]?.[locale] ?? category.replaceAll("-", " ");
}
