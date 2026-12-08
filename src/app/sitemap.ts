import type { MetadataRoute } from "next";
import { SEED_ARTICLES } from "@/data/seed";
import { getSupabaseClient } from "@/lib/supabase";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://thinglhangpost.com";

  const staticRoutes = [
    "",
    "/sahei",
    "/sports",
    "/jobs",
    "/schemes",
    "/weather",
    "/about",
    "/distribution",
    "/subscribe",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  let slugs = SEED_ARTICLES.map((a) => ({
    slug: a.slug,
    published_at: a.published_at,
  }));

  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data } = await supabase
        .from("articles")
        .select("slug, published_at")
        .eq("status", "published");
      if (data && data.length > 0) {
        slugs = data as { slug: string; published_at: string }[];
      }
    } catch {
      // keep seed slugs
    }
  }

  const articleRoutes = slugs.map((item) => ({
    url: `${baseUrl}/article/${item.slug}`,
    lastModified: new Date(item.published_at),
  }));

  return [...staticRoutes, ...articleRoutes];
}
