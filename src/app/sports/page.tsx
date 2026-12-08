import type { Metadata } from "next";
import React from "react";
import { getSupabaseClient } from "@/lib/supabase";
import {
  SEED_LOCAL_ADS,
  SEED_SPORTS_MATCHES,
  SEED_SPORTS_STORIES,
} from "@/data/seed";
import type { LocalAd, SportsMatch, SportsStory } from "@/types/news";
import { SportsClient } from "@/components/SportsClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Hills Sports Desk",
  description:
    "District football scores, bamboo archery tournaments, badminton championships, and local athletics across the hill districts.",
};

export default async function SportsPage() {
  const supabase = getSupabaseClient();
  let matches: SportsMatch[] = SEED_SPORTS_MATCHES;
  let stories: SportsStory[] = SEED_SPORTS_STORIES;
  let localAds: LocalAd[] = SEED_LOCAL_ADS;

  if (supabase) {
    try {
      const [mRes, sRes, aRes] = await Promise.all([
        supabase.from("sports_matches").select("*").order("created_at", { ascending: false }),
        supabase.from("sports_stories").select("*").order("published_at", { ascending: false }),
        supabase
          .from("local_ads")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);
      if (mRes.data && mRes.data.length > 0) matches = mRes.data as SportsMatch[];
      if (sRes.data && sRes.data.length > 0) stories = sRes.data as SportsStory[];
      if (aRes.data && aRes.data.length > 0) localAds = aRes.data as LocalAd[];
    } catch {
      // Fallback to seeded sports data
    }
  }

  return (
    <SportsClient
      initialMatches={matches}
      initialStories={stories}
      localAds={localAds}
    />
  );
}
