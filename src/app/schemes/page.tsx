import type { Metadata } from "next";
import React from "react";
import { getSupabaseClient } from "@/lib/supabase";
import {
  SEED_GOVT_SCHEMES,
  SEED_LOCAL_ADS,
  SEED_RECRUITMENT_PORTALS,
} from "@/data/seed";
import type { GovtRecruitmentPortal, GovtScheme, LocalAd } from "@/types/news";
import { SchemesClient } from "@/components/SchemesClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Govt Schemes & Official Post Openings",
  description:
    "Direct links to official Manipur Government & All-India recruitment portals (MPSC, Employment Exchange, e-Seba, Police, UPSC, SSC, NCS) and citizen welfare schemes.",
};

export default async function SchemesPage() {
  const supabase = getSupabaseClient();
  let portals: GovtRecruitmentPortal[] = SEED_RECRUITMENT_PORTALS;
  let schemes: GovtScheme[] = SEED_GOVT_SCHEMES;
  let localAds: LocalAd[] = SEED_LOCAL_ADS;

  if (supabase) {
    try {
      const [pRes, sRes, aRes] = await Promise.all([
        supabase
          .from("govt_recruitment_portals")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase.from("govt_schemes").select("*").order("created_at", { ascending: false }),
        supabase
          .from("local_ads")
          .select("*")
          .eq("is_active", true)
          .order("created_at", { ascending: false }),
      ]);
      if (pRes.data && pRes.data.length > 0) portals = pRes.data as GovtRecruitmentPortal[];
      if (sRes.data && sRes.data.length > 0) schemes = sRes.data as GovtScheme[];
      if (aRes.data && aRes.data.length > 0) localAds = aRes.data as LocalAd[];
    } catch {
      // Fallback to seeded schemes & portals
    }
  }

  return (
    <SchemesClient
      initialPortals={portals}
      initialSchemes={schemes}
      localAds={localAds}
    />
  );
}
