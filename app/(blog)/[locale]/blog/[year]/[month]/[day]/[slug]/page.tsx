import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { postMetadata, renderPost } from "@/components/post-content";
import { getAllPosts, postRouteParts } from "@/lib/posts";

type Route = { locale: string; year: string; month: string; day: string; slug: string };
type Props = { params: Promise<Route> };

async function findPost(params: Route) {
  const posts = await getAllPosts();
  let slug = params.slug;
  try {
    slug = decodeURIComponent(slug);
  } catch {
    return { post: undefined, posts };
  }
  const post = posts.find((candidate) => {
    const route = postRouteParts(candidate);
    return route.locale === params.locale && route.year === params.year && route.month === params.month && route.day === params.day && route.slug === slug;
  });
  return { post, posts };
}

export async function generateStaticParams() {
  return (await getAllPosts()).map(postRouteParts);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { post, posts } = await findPost(await params);
  return post ? postMetadata(post, posts) : {};
}

export default async function BlogPostPage({ params }: Props) {
  const { post } = await findPost(await params);
  if (!post) notFound();
  return renderPost(post);
}
