import type { Metadata } from "next";
import React from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { SEED_ARTICLES, SEED_LOCAL_ADS } from "@/data/seed";
import type { Article, LocalAd } from "@/types/news";
import { ArticleDetailClient } from "@/components/ArticleDetailClient";

export const dynamic = "force-dynamic";

async function loadArticlesAndAds(): Promise<{ articles: Article[]; localAds: LocalAd[] }> {
  const supabase = getSupabaseClient();
  let articles: Article[] = SEED_ARTICLES;
  let localAds: LocalAd[] = SEED_LOCAL_ADS;

  if (supabase) {
    try {
      const [artRes, adsRes] = await Promise.all([
        supabase
          .from("articles")
          .select("*")
          .eq("status", "published")
          .order("published_at", { ascending: false }),
        supabase
          .from("local_ads")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);
      if (artRes.data && artRes.data.length > 0) {
        const dbArticles = artRes.data as Article[];
        const dbSlugs = new Set(dbArticles.map((a) => a.slug));
        articles = [...dbArticles, ...SEED_ARTICLES.filter((s) => !dbSlugs.has(s.slug))];
      }
      if (adsRes.data && adsRes.data.length > 0) {
        localAds = adsRes.data as LocalAd[];
      }
    } catch {
      // Fallback to seeded data
    }
  }

  return { articles, localAds };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { articles } = await loadArticlesAndAds();
  const article = articles.find((a) => a.slug === slug);
  if (!article) return { title: "Read Dispatch" };

  return {
    title: article.title_en,
    description: article.excerpt_en,
    openGraph: {
      title: article.title_en,
      description: article.excerpt_en,
      type: "article",
      publishedTime: article.published_at,
      images: article.image_url ? [article.image_url] : ["/images/hills-lead.jpg"],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title_en,
      description: article.excerpt_en,
      images: article.image_url ? [article.image_url] : ["/images/hills-lead.jpg"],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { articles, localAds } = await loadArticlesAndAds();

  const article = articles.find((a) => a.slug === slug) || null;
  const related = articles.filter((a) => a.slug !== slug).slice(0, 3);

  return (
    <ArticleDetailClient
      slug={slug}
      article={article}
      relatedArticles={related}
      localAds={localAds}
    />
  );
}
