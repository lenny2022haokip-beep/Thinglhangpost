import type { Metadata } from "next";
import React from "react";
import { getSupabaseClient } from "@/lib/supabase";
import { SEED_LOCAL_ADS, SEED_LOCAL_JOBS } from "@/data/seed";
import type { LocalAd, LocalJob } from "@/types/news";
import { JobsBoardClient } from "@/components/JobsBoardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Local Jobs & Opportunities",
  description:
    "Verified local job openings across schools, clinics, solar services, NGOs, and transport in Churachandpur, Kangpokpi, Jiribam, and Chandel.",
};

export default async function JobsPage() {
  const supabase = getSupabaseClient();
  let jobs: LocalJob[] = SEED_LOCAL_JOBS;
  let localAds: LocalAd[] = SEED_LOCAL_ADS;

  if (supabase) {
    try {
      const [jobsRes, adsRes] = await Promise.all([
        supabase
          .from("local_jobs")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
        supabase
          .from("local_ads")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);
      if (jobsRes.data && jobsRes.data.length > 0) jobs = jobsRes.data as LocalJob[];
      if (adsRes.data && adsRes.data.length > 0) localAds = adsRes.data as LocalAd[];
    } catch {
      // Fallback to seeded jobs & ads
    }
  }

  return <JobsBoardClient initialJobs={jobs} localAds={localAds} />;
}
