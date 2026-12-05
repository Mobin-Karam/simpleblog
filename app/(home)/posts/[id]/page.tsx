import { notFound, permanentRedirect } from "next/navigation";
import { getAllPosts, getPost, postPath } from "@/lib/posts";

type Props = { params: Promise<{ id: string }> };

export async function generateStaticParams() {
  return (await getAllPosts()).map((post) => ({ id: post.id }));
}

export default async function LegacyPostPage({ params }: Props) {
  const post = await getPost((await params).id);
  if (!post) notFound();
  permanentRedirect(postPath(post));
}
