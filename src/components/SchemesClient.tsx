"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Building,
  CheckCircle2,
  ExternalLink,
  FileText,
  Landmark,
  ShieldCheck,
} from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { LocalAdsSection } from "@/components/LocalAdsSection";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { pickLang } from "@/data/seed";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import type { GovtRecruitmentPortal, GovtScheme, LocalAd } from "@/types/news";

const PORTAL_SCOPES = ["All Sectors", "Manipur State", "All-India / Central"] as const;
const SCHEME_CATEGORIES = [
  "All",
  "Students & Youth",
  "Farmers & Livelihood",
  "Health & Women",
  "Social Welfare",
] as const;

interface SchemesClientProps {
  initialPortals: GovtRecruitmentPortal[];
  initialSchemes: GovtScheme[];
  localAds: LocalAd[];
}

export function SchemesClient({
  initialPortals,
  initialSchemes,
  localAds,
}: SchemesClientProps) {
  const { lang } = useNewsPreferences();
  const [portalScope, setPortalScope] = useState<(typeof PORTAL_SCOPES)[number]>("All Sectors");
  const [schemeCat, setSchemeCat] = useState<(typeof SCHEME_CATEGORIES)[number]>("All");
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    setLocalCms(readLocalCms());
  }, []);

  const allPortals = useMemo(
    () => mergeCmsList("portals", initialPortals, localCms),
    [localCms, initialPortals]
  );
  const allSchemes = useMemo(
    () => mergeCmsList("schemes", initialSchemes, localCms),
    [localCms, initialSchemes]
  );
  const allAds = useMemo(
    () => mergeCmsList("localAds", localAds, localCms),
    [localCms, localAds]
  );

  const filteredPortals = useMemo(
    () =>
      portalScope === "All Sectors"
        ? allPortals
        : allPortals.filter((p) => p.scope === portalScope),
    [allPortals, portalScope]
  );

  const filteredSchemes = useMemo(
    () =>
      schemeCat === "All"
        ? allSchemes
        : allSchemes.filter((s) => s.category === schemeCat),
    [allSchemes, schemeCat]
  );

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Front Page
          </Link>

          <Link
            href="/jobs"
            className="font-sans-ui inline-flex items-center gap-1.5 border px-3.5 py-2 text-xs font-bold tracking-wider uppercase"
            style={{ backgroundColor: "var(--cream)", borderColor: "var(--ink)", color: "var(--ink)" }}
          >
            View Private &amp; Local District Jobs
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Official Govt Desk Hero */}
        <section
          className="border-2 p-1.5 shadow-md"
          style={{ backgroundColor: "#21150b", borderColor: "var(--gold)" }}
        >
          <div className="border p-6 sm:p-8" style={{ borderColor: "rgba(229,184,92,0.4)" }}>
            <span
              className="font-sans-ui inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
              style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
            >
              <Landmark className="h-3.5 w-3.5" />
              Official Manipur &amp; All-India Govt Desk
            </span>
            <h1 className="font-display mt-3 text-3xl font-black text-[#faf3e6] sm:text-4xl">
              Government Schemes &amp; Official Post Openings
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-[#dec9a8]">
              Direct, verified connections to Manipur Government recruitment commissions,
              employment exchanges, central ministries (UPSC, SSC, NCS), and citizen welfare schemes
              across all sectors.
            </p>
          </div>
        </section>

        {/* SECTION 1: Official Recruitment Portals (Manipur + All-India) */}
        <section>
          <div
            className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 pb-3"
            style={{ borderColor: "var(--ink)" }}
          >
            <div>
              <span
                className="font-sans-ui inline-flex items-center gap-1 text-[11px] font-bold tracking-widest uppercase"
                style={{ color: "var(--red)" }}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified .gov.in / .nic.in Portals
              </span>
              <h2 className="font-display text-2xl font-black" style={{ color: "var(--ink)" }}>
                Official Post Openings — Manipur &amp; Across India
              </h2>
            </div>

            <div className="font-sans-ui flex flex-wrap gap-1.5">
              {PORTAL_SCOPES.map((sc) => {
                const active = portalScope === sc;
                return (
                  <button
                    key={sc}
                    type="button"
                    onClick={() => setPortalScope(sc)}
                    className="rounded-sm border px-3 py-1 text-xs font-bold uppercase cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--ink)" : "var(--cream)",
                      borderColor: active ? "var(--ink)" : "var(--border-dark)",
                      color: active ? "var(--cream)" : "var(--ink)",
                    }}
                  >
                    {sc}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            {filteredPortals.map((portal) => (
              <a
                key={portal.id}
                href={portal.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between border p-4 transition-shadow hover:shadow-md"
                style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)" }}
              >
                <div>
                  <div className="font-sans-ui flex items-center justify-between gap-1 text-[10px] font-bold tracking-wider uppercase">
                    <span
                      className="px-2 py-0.5"
                      style={{
                        backgroundColor:
                          portal.scope === "Manipur State" ? "var(--red)" : "var(--ink)",
                        color: "#faf3e6",
                      }}
                    >
                      {portal.scope}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" style={{ color: "var(--muted)" }} />
                  </div>

                  <h3
                    className="font-display mt-2.5 text-lg leading-snug font-black group-hover:underline"
                    style={{ color: "var(--ink)" }}
                  >
                    {portal.name}
                  </h3>
                  <p className="font-sans-ui mt-1 text-[11px] font-bold uppercase" style={{ color: "var(--red)" }}>
                    {portal.sector}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                    {portal.posts_covered}
                  </p>
                </div>

                <div
                  className="font-sans-ui mt-4 flex items-center justify-between border-t pt-2.5 text-[11px] font-bold"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                >
                  <span className="truncate">{portal.domain_label}</span>
                  <span style={{ color: "var(--red)" }}>Visit →</span>
                </div>
              </a>
            ))}
          </div>
        </section>

        <LocalAdsSection ads={allAds} variant="leaderboard" />

        {/* SECTION 2: Govt Provided Welfare & Citizen Schemes */}
        <section>
          <div
            className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b-2 pb-3"
            style={{ borderColor: "var(--ink)" }}
          >
            <div>
              <span
                className="font-sans-ui inline-flex items-center gap-1 text-[11px] font-bold tracking-widest uppercase"
                style={{ color: "var(--red)" }}
              >
                <Building className="h-3.5 w-3.5" />
                Citizen Benefits &amp; Entitlements
              </span>
              <h2 className="font-display text-2xl font-black" style={{ color: "var(--ink)" }}>
                Government Welfare Schemes Directory
              </h2>
            </div>

            <div className="font-sans-ui flex flex-wrap gap-1.5">
              {SCHEME_CATEGORIES.map((cat) => {
                const active = schemeCat === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSchemeCat(cat)}
                    className="rounded-sm border px-3 py-1 text-xs font-bold uppercase cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--red)" : "var(--cream)",
                      borderColor: active ? "var(--red)" : "var(--border-dark)",
                      color: active ? "#ffffff" : "var(--ink)",
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {filteredSchemes.map((sch) => (
              <article
                key={sch.id}
                className="flex flex-col justify-between border border-l-4 p-5"
                style={{
                  backgroundColor: "var(--cream)",
                  borderColor: "var(--border-dark)",
                  borderLeftColor: sch.level === "Manipur State" ? "var(--red)" : "var(--gold)",
                }}
              >
                <div>
                  {sch.image_url && (
                    <div className="mb-3 aspect-[16/9] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                      <img
                        src={sch.image_url}
                        alt={pickLang(lang, sch.title_en, sch.title_kuki)}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="font-sans-ui flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase">
                    <span
                      className="px-2 py-0.5"
                      style={{ backgroundColor: "var(--gold-pale)", color: "#1b1209" }}
                    >
                      {sch.level}
                    </span>
                    <span style={{ color: "var(--muted)" }}>{sch.category}</span>
                  </div>

                  <h3 className="font-display mt-2.5 text-xl font-black" style={{ color: "var(--ink)" }}>
                    {pickLang(lang, sch.title_en, sch.title_kuki)}
                  </h3>
                  <p className="font-sans-ui mt-0.5 text-xs font-semibold" style={{ color: "var(--red)" }}>
                    {sch.department}
                  </p>

                  <div className="mt-3 space-y-2 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                    <p className="flex items-start gap-1.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--red)" }} />
                      <span>
                        <strong>Benefit:</strong> {sch.benefit_summary}
                      </span>
                    </p>
                    <p>
                      <strong>Eligibility:</strong> {sch.eligibility}
                    </p>
                    <p className="flex items-start gap-1.5">
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--muted)" }} />
                      <span>
                        <strong>Documents:</strong> {sch.documents}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="font-sans-ui mt-4 border-t pt-3" style={{ borderColor: "var(--border)" }}>
                  <a
                    href={sch.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wider uppercase text-white hover:opacity-90"
                    style={{ backgroundColor: "var(--ink)" }}
                  >
                    {sch.official_label}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <LocalAdsSection ads={allAds} variant="showcase" />
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
