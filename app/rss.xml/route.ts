import { absoluteUrl, getAllPosts, postPath } from "@/lib/posts";

function escape(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await getAllPosts();
  const items = posts.map((post) => `<item><title>${escape(post.title)}</title><link>${escape(absoluteUrl(postPath(post)))}</link><guid isPermaLink="true">${escape(absoluteUrl(postPath(post)))}</guid><pubDate>${new Date(post.publishedAt ?? `${post.date}T12:00:00Z`).toUTCString()}</pubDate><description><![CDATA[${post.description}]]></description><author>${escape(post.author)}</author></item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Blog | Mobin Karam</title><link>${absoluteUrl("/")}</link><description>Writing by Mobin Karam on software, projects, and technology.</description><language>en</language><lastBuildDate>${posts[0] ? new Date(posts[0].publishedAt ?? `${posts[0].date}T12:00:00Z`).toUTCString() : new Date().toUTCString()}</lastBuildDate>${items}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=3600" } });
}
