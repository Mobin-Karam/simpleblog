"use client";

import { useState } from "react";
import Link from "next/link";
import type { Post } from "@/lib/posts";

type Summary = Omit<Post, "content">;

export function LoadMorePosts({ initialPosts, total }: { initialPosts: Summary[]; total: number }) {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const canLoadMore = posts.length < total;

  async function loadMore() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/posts?offset=${posts.length}`);
      if (!response.ok) throw new Error("Request failed");
      const payload = (await response.json()) as { posts: Summary[] };
      setPosts((current) => [...current, ...payload.posts]);
    } catch {
      setError("More posts could not be loaded. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <ol className="post-list">
        {posts.map((post, index) => (
          <li className="post-item" key={post.id}>
            <Link className="post-row" href={`/posts/${encodeURIComponent(post.id)}`}>
              <span className="post-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <article lang={post.locale === "fa" ? "fa-IR" : "en"} dir={post.locale === "fa" ? "rtl" : "ltr"}>
                <div className="post-meta"><time dateTime={post.date}>{formatDate(post.date, post.locale)}</time><span>•</span><span>{post.category}</span></div>
                <h2>{post.title}</h2>
                <p>{post.description}</p>
              </article>
            </Link>
          </li>
        ))}
      </ol>
      {canLoadMore && <div className="more-wrap"><button onClick={loadMore} disabled={loading}>{loading ? "Loading posts…" : "Load 10 more"}</button></div>}
      {error && <p className="load-error" role="status">{error}</p>}
    </>
  );
}

function formatDate(date: string, locale: Post["locale"]) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en", { dateStyle: "medium" }).format(new Date(`${date}T12:00:00Z`));
}
