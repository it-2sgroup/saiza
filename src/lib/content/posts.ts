import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import type { JobPost, NewsPost } from "@/lib/admin/types";
import { CONTENT_TAGS } from "./cacheTags";
import { cachedRead } from "./cached";

// Public reads of news and job posts. Only the columns the site renders are
// selected (no author_id), and only published / open rows. Cached across
// requests under the news / jobs tags; cache() dedupes the metadata + page
// calls of one request into a single read.

export type PublicNewsPost = Pick<
  NewsPost,
  "id" | "slug" | "title" | "excerpt" | "body" | "cover_image" | "tag" | "published_at" | "updated_at"
>;

export type PublicJobPost = Pick<
  JobPost,
  | "id"
  | "slug"
  | "title"
  | "department"
  | "location"
  | "employment_type"
  | "description"
  | "requirements"
  | "benefits"
  | "salary_note"
  | "published_at"
  | "updated_at"
>;

const NEWS_COLUMNS = "id, slug, title, excerpt, body, cover_image, tag, published_at, updated_at";
const JOB_COLUMNS =
  "id, slug, title, department, location, employment_type, description, requirements, benefits, salary_note, published_at, updated_at";

const readNews = cachedRead(
  "news_posts:published",
  [CONTENT_TAGS.news],
  async (): Promise<PublicNewsPost[]> => {
    const { data, error } = await createPublicClient()
      .from("news_posts")
      .select(NEWS_COLUMNS)
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as PublicNewsPost[];
  },
  () => [],
);

export const getPublishedNews = cache(readNews);

export const getNewsPostBySlug = cache(async (slug: string): Promise<PublicNewsPost | null> => {
  const posts = await getPublishedNews();
  return posts.find((p) => p.slug === slug) ?? null;
});

const readJobs = cachedRead(
  "job_posts:open",
  [CONTENT_TAGS.jobs],
  async (): Promise<PublicJobPost[]> => {
    const { data, error } = await createPublicClient()
      .from("job_posts")
      .select(JOB_COLUMNS)
      .eq("status", "open")
      .order("published_at", { ascending: false });
    if (error) throw error;
    return (data ?? []) as PublicJobPost[];
  },
  () => [],
);

export const getOpenJobs = cache(readJobs);

export const getJobBySlug = cache(async (slug: string): Promise<PublicJobPost | null> => {
  const jobs = await getOpenJobs();
  return jobs.find((j) => j.slug === slug) ?? null;
});
