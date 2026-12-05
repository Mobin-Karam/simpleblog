"use client";

import { useState } from "react";
import Link from "next/link";
import { categoryLabel, comparePosts, postPath, type Post } from "@/lib/posts";

type Summary = Omit<Post, "content">;

export function LoadMorePosts({ initialPosts, total }: { initialPosts: Summary[]; total: number }) {
  const [posts, setPosts] = useState(initialPosts);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const orderedPosts = [...posts].sort(comparePosts);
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
      <ol className="post-timeline" aria-label="Articles, newest first">
        {orderedPosts.map((post) => (
          <li className="timeline-entry" key={post.id}>
            <time className="timeline-date" dateTime={post.publishedAt ?? post.date} lang={post.locale === "fa" ? "fa-IR" : "en"} dir={post.locale === "fa" ? "rtl" : "ltr"}>{formatDate(post.date, post.locale)}{post.publishedAt && <span className="timeline-time">{formatTime(post.publishedAt, post.locale)}</span>}</time>
            <span className="timeline-marker" aria-hidden="true" />
            <Link className="timeline-story" href={postPath(post)}>
              <article lang={post.locale === "fa" ? "fa-IR" : "en"} dir={post.locale === "fa" ? "rtl" : "ltr"}>
                <div className="timeline-meta"><span>{categoryLabel(post.category, post.locale)}</span>{post.readingTime && <span>{post.locale === "fa" ? post.readingTime + " دقیقه" : post.readingTime + " min"}</span>}</div>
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

function formatTime(publishedAt: string, locale: Post["locale"]) {
  return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Tehran" }).format(new Date(publishedAt));
}
