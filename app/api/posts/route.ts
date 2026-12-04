import { NextResponse } from "next/server";
import { getAllPosts, serializePost } from "@/lib/posts";

export async function GET(request: Request) {
  const offsetValue = new URL(request.url).searchParams.get("offset");
  const offset = Math.max(0, Number.parseInt(offsetValue ?? "0", 10) || 0);
  const posts = await getAllPosts();
  return NextResponse.json({ posts: posts.slice(offset, offset + 10).map(serializePost), total: posts.length });
}
