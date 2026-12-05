import type { MetadataRoute } from "next";
import { getAllPosts, postPath, siteUrl } from "@/lib/posts";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getAllPosts();
  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1, images: [siteUrl + "/mobinkaram.jpeg"] },
    ...posts.map((post) => {
      const translation = posts.find((candidate) => candidate.translationKey === post.translationKey && candidate.locale !== post.locale);
      const defaultPost = posts.find((candidate) => candidate.translationKey === post.translationKey && candidate.locale === "en") ?? post;
      return {
      url: `${siteUrl}${postPath(post)}`,
      lastModified: new Date(post.publishedAt ?? post.date),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      alternates: { languages: { [post.locale]: `${siteUrl}${postPath(post)}`, ...(translation ? { [translation.locale]: `${siteUrl}${postPath(translation)}` } : {}), "x-default": `${siteUrl}${postPath(defaultPost)}` } },
    }; }),
  ];
}
