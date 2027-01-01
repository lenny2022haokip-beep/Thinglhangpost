"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, Crown, Feather, Sparkles } from "lucide-react";
import type { LocalAd, SaheiIssue } from "@/types/news";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { pickLang } from "@/data/seed";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import { MastheadHeader } from "./MastheadHeader";
import { MobileBottomNav } from "./MobileBottomNav";
import { PaywallCard } from "./PaywallCard";
import { LocalAdsSection } from "./LocalAdsSection";
import { SiteFooter } from "./SiteFooter";

interface SaheiMagazineClientProps {
  issues: SaheiIssue[];
  localAds: LocalAd[];
}

export function SaheiMagazineClient({ issues, localAds }: SaheiMagazineClientProps) {
  const { lang, hasPremiumAccess } = useNewsPreferences();
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    setLocalCms(readLocalCms());
  }, []);

  const allIssues = mergeCmsList("saheiIssues", issues, localCms);
  const allAds = mergeCmsList("localAds", localAds, localCms);
  const [selectedIssueId, setSelectedIssueId] = useState<string>(allIssues[0]?.id || "");
  const selectedIssue = allIssues.find((iss) => iss.id === selectedIssueId) || allIssues[0];

  if (!selectedIssue) {
    return null;
  }

  const title = pickLang(lang, selectedIssue.title_en, selectedIssue.title_kuki);
  const subtitle = pickLang(lang, selectedIssue.subtitle_en, selectedIssue.subtitle_kuki);
  const note = pickLang(lang, selectedIssue.editors_note_en, selectedIssue.editors_note_kuki);
  const body = pickLang(lang, selectedIssue.body_en, selectedIssue.body_kuki);
  const isLocked = selectedIssue.is_premium && !hasPremiumAccess;

  return (
    <div className="min-h-screen overflow-x-hidden pb-20 md:pb-10">
      <MastheadHeader breakingArticles={[]} />

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Thinglhang Post
          </Link>

          <Link
            href="/subscribe"
            className="font-sans-ui inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold tracking-wider uppercase text-white"
            style={{ backgroundColor: hasPremiumAccess ? "#1b7a3d" : "var(--red)" }}
          >
            <Crown className="h-3.5 w-3.5" />
            {hasPremiumAccess ? "Subscriber Access Active" : "Unlock Sahei — ₹60/mo"}
          </Link>
        </div>

        {/* Sahei Magazine Center Hero Shelf */}
        <section
          className="border-2 p-1.5 shadow-lg"
          style={{ backgroundColor: "#21150b", borderColor: "var(--gold)" }}
        >
          <div
            className="border p-6 sm:p-8"
            style={{ borderColor: "rgba(229, 184, 92, 0.4)" }}
          >
            <div className="flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: "rgba(229, 184, 92, 0.25)" }}>
              <div>
                <span
                  className="font-sans-ui inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
                  style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Sahei • Magazine Center
                </span>
                <h1 className="font-display mt-3 text-3xl font-black text-[#faf3e6] sm:text-5xl">
                  The Hills’ Cultural &amp; Literary Journal
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-[#dec9a8]">
                  Long-form essays, oral histories, artisan profiles, and archival dispatches from
                  across the hill districts. Select any edition below to read.
                </p>
              </div>
            </div>

            {/* Cover Shelf */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {allIssues.map((iss) => {
                const active = iss.id === selectedIssue.id;
                const issTitle = pickLang(lang, iss.title_en, iss.title_kuki);
                return (
                  <button
                    key={iss.id}
                    type="button"
                    onClick={() => setSelectedIssueId(iss.id)}
                    className="group flex items-start gap-4 border p-3.5 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "#332112" : "rgba(255,255,255,0.03)",
                      borderColor: active ? "#e5b85c" : "rgba(229, 184, 92, 0.28)",
                    }}
                  >
                    <div
                      className="w-20 shrink-0 border p-1"
                      style={{ backgroundColor: "var(--cream)", borderColor: "#e5b85c" }}
                    >
                      {iss.cover_image_url ? (
                        <div className="aspect-[3/4] w-full overflow-hidden">
                          <img
                            src={iss.cover_image_url}
                            alt={issTitle}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      ) : (
                        <div className="flex aspect-[3/4] items-center justify-center bg-[#21150b] text-xs font-bold text-[#e5b85c]">
                          SAHEI
                        </div>
                      )}
                    </div>

                    <div className="flex-1">
                      <span className="font-sans-ui text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                        Issue #{iss.issue_number} • {iss.published_month}
                      </span>
                      <h2 className="font-display mt-1 text-base leading-snug font-bold text-[#faf3e6]">
                        {issTitle}
                      </h2>
                      <p className="font-sans-ui mt-1.5 line-clamp-2 text-xs text-[#dec9a8]">
                        {pickLang(lang, iss.subtitle_en, iss.subtitle_kuki)}
                      </p>
                      <span className="font-sans-ui mt-2 inline-block text-[11px] font-bold uppercase text-[#e5b85c]">
                        {active ? "◆ Currently Reading" : "Open Issue →"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Active Magazine Reading Room */}
        <article
          className="grid grid-cols-1 border border-t-4 shadow-sm lg:grid-cols-12"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border-dark)",
            borderTopColor: "var(--red)",
          }}
        >
          {/* Left Cover & Highlights */}
          <aside
            className="border-b p-6 lg:col-span-4 lg:border-r lg:border-b-0"
            style={{ backgroundColor: "var(--paper-dark)", borderColor: "var(--border)" }}
          >
            <div
              className="mx-auto max-w-xs border-2 p-2 shadow-md"
              style={{ backgroundColor: "var(--cream)", borderColor: "var(--ink)" }}
            >
              {selectedIssue.cover_image_url && (
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={selectedIssue.cover_image_url}
                    alt={title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="font-sans-ui mt-2 flex items-center justify-between text-[11px] font-bold tracking-widest uppercase">
                <span style={{ color: "var(--red)" }}>Issue #{selectedIssue.issue_number}</span>
                <span style={{ color: "var(--ink)" }}>{selectedIssue.published_month}</span>
              </div>
            </div>

            <div
              className="mt-6 border-t pt-4"
              style={{ borderColor: "var(--border-dark)" }}
            >
              <span
                className="font-sans-ui text-[11px] font-bold tracking-widest uppercase"
                style={{ color: "var(--red)" }}
              >
                Editor&apos;s Note
              </span>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: "var(--ink-light)" }}>
                {note}
              </p>
            </div>

            <div
              className="mt-5 border-t pt-4"
              style={{ borderColor: "var(--border-dark)" }}
            >
              <span
                className="font-sans-ui inline-flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase"
                style={{ color: "var(--ink)" }}
              >
                <Feather className="h-3.5 w-3.5" style={{ color: "var(--red)" }} />
                Submit to Sahei
              </span>
              <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                Interested in contributing cultural essays or reserving print copies of Sahei?
                Check our circulation desks and reader pass plans.
              </p>
              <Link
                href="/distribution"
                className="font-sans-ui mt-2.5 inline-block border px-3 py-1.5 text-xs font-bold uppercase"
                style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
              >
                Print &amp; Contributors →
              </Link>
            </div>
          </aside>

          {/* Right Essay Reader */}
          <div className="p-6 sm:p-10 lg:col-span-8">
            <div className="font-sans-ui flex flex-wrap items-center gap-2 text-xs font-bold tracking-widest uppercase">
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5 text-white"
                style={{ backgroundColor: "var(--red)" }}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Sahei Feature
              </span>
              <span style={{ color: "var(--muted)" }}>
                Issue #{selectedIssue.issue_number} • {selectedIssue.published_month}
              </span>
            </div>

            <h2
              className="font-display mt-3 text-3xl leading-tight font-black sm:text-4xl"
              style={{ color: "var(--ink)" }}
            >
              {title}
            </h2>
            <p className="mt-2 text-base italic" style={{ color: "var(--ink-light)" }}>
              {subtitle}
            </p>

            <div className="mt-6 space-y-5 leading-relaxed" style={{ color: "var(--ink)" }}>
              {isLocked ? (
                <>
                  <p className="broadsheet-dropcap">{body.split("\n\n")[0]}</p>
                  <PaywallCard contextTitle="Subscribe to read the full Sahei Magazine issue (₹60/mo or 1-Month Exempt)" />
                </>
              ) : (
                body.split("\n\n").map((para, i) => {
                  const isSectionHeading =
                    para.startsWith("PART ") || para.startsWith("THEN ");
                  return (
                    <p
                      key={i}
                      className={
                        isSectionHeading
                          ? "font-display pt-3 text-xl font-bold text-[#8b1e1e]"
                          : i === 0
                            ? "broadsheet-dropcap"
                            : ""
                      }
                    >
                      {para}
                    </p>
                  );
                })
              )}
            </div>
          </div>
        </article>

        {/* Regional Sponsor Showcase inside Sahei Magazine Center */}
        <LocalAdsSection ads={allAds} variant="showcase" />
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
