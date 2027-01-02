import { GUIDE_ARTICLES } from "@/lib/guides/content";
import { indexablePromptWhere } from "@/lib/prompt-visibility";
import { promptLastModified } from "@/lib/prompt-tests";
import type { MetadataRoute } from "next";
import { db } from "@/server/lib/db";
import { getIndexableCategorySlugs } from "@/server/services/category.service";
import { prompts } from "@/server/models/prompt.model";
import { getIndexableCollectionSlugs } from "@/server/services/collection.service";
import { listIndexableCreatorHandles } from "@/server/services/creator.service";
import { getIndexableModels } from "@/server/services/model-catalog.service";

/**
 * Dynamic sitemap.
 *
 * Lists only URLs we want indexed: it must never contain a page that is
 * noindexed (/search, tags, empty community pages, prompts without a sample).
 * `lastModified` is set only where we know a real date.
 * Generated at build time and revalidated every 6 hours.
 *
 * Google supports up to 50,000 URLs per sitemap. We split when we exceed
 * ~40k (not yet — single sitemap is fine).
 */
export const revalidate = 21600; // 6 hours

const BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

const QUERY_TIMEOUT_MS = 15_000;

async function safeQuery<T>(
  label: string,
  fn: () => Promise<T>,
  fallback: T,
): Promise<T> {
  // Hard-bound each lookup so a single slow / hung query never starves
  // the 60s budget Next allocates to the sitemap worker.
  const timeout = new Promise<T>((_, reject) => {
    setTimeout(
      () => reject(new Error(`${label} timed out after ${QUERY_TIMEOUT_MS}ms`)),
      QUERY_TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([fn(), timeout]);
  } catch (err) {
    console.error(`[sitemap] ${label} failed:`, err);
    return fallback;
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [
    promptRows,
    categoryRows,
    modelRows,
    collectionSlugs,
    creatorHandles,
  ] = await Promise.all([
    safeQuery("prompts", () =>
      db
        .select({
          slug: prompts.slug,
          updatedAt: prompts.updatedAt,
        })
        .from(prompts)
        .where(indexablePromptWhere()),
      [],
    ),
    safeQuery(
      "categories",
      () => getIndexableCategorySlugs(),
      [],
    ),
    safeQuery("models", () => getIndexableModels(), []),
    safeQuery(
      "collections",
      () => getIndexableCollectionSlugs(),
      [] as string[],
    ),
    safeQuery(
      "creators",
      () => listIndexableCreatorHandles(),
      [] as string[],
    ),
  ]);

  // ─── Static pages ──────────────────────────────────────
  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/models`,
      changeFrequency: "weekly",
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/guides`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/contact`,
      changeFrequency: "yearly",
      priority: 0.35,
    },
    {
      url: `${BASE_URL}/generate`,
      changeFrequency: "monthly",
      priority: 0.55,
    },
    {
      url: `${BASE_URL}/about`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${BASE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${BASE_URL}/terms`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
  ];

  // ─── Categories ────────────────────────────────────────
  const categoryRoutes: MetadataRoute.Sitemap = categoryRows.map((c) => ({
    url: `${BASE_URL}/category/${c.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  // ─── Prompts ───────────────────────────────────────────
  const promptRoutes: MetadataRoute.Sitemap = promptRows.map((p) => ({
    url: `${BASE_URL}/prompt/${p.slug}`,
    lastModified: promptLastModified(p.slug, p.updatedAt),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  const modelRoutes: MetadataRoute.Sitemap = modelRows.map((m) => ({
    url: `${BASE_URL}/models/${m.slug}`,
    changeFrequency: "weekly",
    priority: 0.65,
  }));

  const collectionRoutes: MetadataRoute.Sitemap = collectionSlugs.map(
    (slug) => ({
      url: `${BASE_URL}/c/${slug}`,
      changeFrequency: "weekly",
      priority: 0.6,
    }),
  );

  const creatorRoutes: MetadataRoute.Sitemap = creatorHandles.map((handle) => ({
    url: `${BASE_URL}/u/${handle}`,
    changeFrequency: "weekly",
    priority: 0.55,
  }));

  const guideRoutes: MetadataRoute.Sitemap = GUIDE_ARTICLES.map((g) => ({
    url: `${BASE_URL}/guides/${g.slug}`,
    lastModified: g.updatedAt ?? g.publishedAt,
    changeFrequency: "monthly",
    priority: 0.65,
  }));

  return [
    ...staticRoutes,
    ...guideRoutes,
    ...categoryRoutes,
    ...modelRoutes,
    ...collectionRoutes,
    ...creatorRoutes,
    ...promptRoutes,
  ];
}
