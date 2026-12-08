import React from "react";
import { getSupabaseClient } from "@/lib/supabase";
import {
  SEED_ARTICLES,
  SEED_BRIEFING,
  SEED_LOCAL_ADS,
  SEED_SAHEI_ISSUES,
} from "@/data/seed";
import type { Article, AudioBriefing, LocalAd, SaheiIssue } from "@/types/news";
import { NewsroomClient } from "@/components/NewsroomClient";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const supabase = getSupabaseClient();

  let articles: Article[] = SEED_ARTICLES;
  let briefing: AudioBriefing = SEED_BRIEFING;
  let saheiIssues: SaheiIssue[] = SEED_SAHEI_ISSUES;
  let localAds: LocalAd[] = SEED_LOCAL_ADS;

  if (supabase) {
    try {
      const [artRes, audRes, saheiRes, adsRes] = await Promise.all([
        supabase
          .from("articles")
          .select("*")
          .eq("status", "published")
          .order("published_at", { ascending: false }),
        supabase
          .from("audio_briefings")
          .select("*")
          .eq("is_active", true)
          .order("published_date", { ascending: false })
          .limit(1)
          .maybeSingle(),
        supabase
          .from("sahei_issues")
          .select("*")
          .eq("status", "published")
          .order("issue_number", { ascending: false }),
        supabase
          .from("local_ads")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);

      if (artRes.data && artRes.data.length > 0) {
        articles = artRes.data as Article[];
      }
      if (audRes.data) {
        briefing = audRes.data as AudioBriefing;
      }
      if (saheiRes.data && saheiRes.data.length > 0) {
        saheiIssues = saheiRes.data as SaheiIssue[];
      }
      if (adsRes.data && adsRes.data.length > 0) {
        localAds = adsRes.data as LocalAd[];
      }
    } catch {
      // Fall back to seed data if Supabase tables are not yet migrated
    }
  }

  return (
    <NewsroomClient
      initialArticles={articles}
      initialBriefing={briefing}
      initialSaheiIssues={saheiIssues}
      initialLocalAds={localAds}
    />
  );
}
