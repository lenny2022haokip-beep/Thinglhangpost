import type { Metadata } from "next";
import React from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { SEED_LOCAL_ADS, SEED_SAHEI_ISSUES } from "@/data/seed";
import type { LocalAd, SaheiIssue } from "@/types/news";
import { SaheiMagazineClient } from "@/components/SaheiMagazineClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sahei Local Magazine Center",
  description:
    "Monthly cultural and literary magazine of the hills: oral histories, weaving traditions, essays, and curated archival editions.",
  openGraph: {
    title: "Sahei Local Magazine — Thinglhang Post",
    description: "Monthly cultural and literary journal of the hill districts.",
    images: ["/images/sahei-cover.jpg"],
  },
};

export default async function SaheiPage() {
  const supabase = getSupabaseClient();
  let issues: SaheiIssue[] = SEED_SAHEI_ISSUES;
  let localAds: LocalAd[] = SEED_LOCAL_ADS;

  if (supabase) {
    try {
      const [saheiRes, adsRes] = await Promise.all([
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

      if (saheiRes.data && saheiRes.data.length > 0) {
        issues = saheiRes.data as SaheiIssue[];
      }
      if (adsRes.data && adsRes.data.length > 0) {
        localAds = adsRes.data as LocalAd[];
      }
    } catch {
      // Fallback to seeded Sahei issues & ads
    }
  }

  return <SaheiMagazineClient issues={issues} localAds={localAds} />;
}

