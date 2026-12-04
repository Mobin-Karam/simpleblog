import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://mobinkaram.ir";
  const posts = await getAllPosts();
  return [
    { url: base, lastModified: new Date() },
    ...posts.map((post) => ({
      url: `${base}/posts/${encodeURIComponent(post.id)}`,
      lastModified: new Date(post.date),
    })),
  ];
}
