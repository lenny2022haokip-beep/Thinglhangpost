"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, Trophy } from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { LocalAdsSection } from "@/components/LocalAdsSection";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { pickLang } from "@/data/seed";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import type { LocalAd, SportsMatch, SportsStory } from "@/types/news";

const SPORT_FILTERS = ["All", "Football", "Archery", "Badminton", "Athletics"] as const;

interface SportsClientProps {
  initialMatches: SportsMatch[];
  initialStories: SportsStory[];
  localAds: LocalAd[];
}

export function SportsClient({
  initialMatches,
  initialStories,
  localAds,
}: SportsClientProps) {
  const { lang } = useNewsPreferences();
  const [activeSport, setActiveSport] = useState<(typeof SPORT_FILTERS)[number]>("All");
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    setLocalCms(readLocalCms());
  }, []);

  const allMatches = mergeCmsList("sportsMatches", initialMatches, localCms);
  const allStories = mergeCmsList("sportsStories", initialStories, localCms);
  const allAds = mergeCmsList("localAds", localAds, localCms);

  const filteredMatches =
    activeSport === "All"
      ? allMatches
      : allMatches.filter((m) => m.sport === activeSport);

  const filteredStories =
    activeSport === "All"
      ? allStories
      : allStories.filter((s) => s.sport === activeSport);

  const leadStory = filteredStories[0] || allStories[0];
  const otherStories = filteredStories.filter((s) => s.id !== leadStory?.id);

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Front Page
          </Link>

          <div className="font-sans-ui flex flex-wrap gap-1.5">
            {SPORT_FILTERS.map((sp) => {
              const active = activeSport === sp;
              return (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setActiveSport(sp)}
                  className="rounded-sm border px-3 py-1 text-xs font-bold tracking-wider uppercase cursor-pointer"
                  style={{
                    backgroundColor: active ? "var(--red)" : "var(--cream)",
                    borderColor: active ? "var(--red)" : "var(--border-dark)",
                    color: active ? "#ffffff" : "var(--ink)",
                  }}
                >
                  {sp}
                </button>
              );
            })}
          </div>
        </div>

        {/* Hills Sports Desk Header & Scoreboard Strip */}
        <section
          className="border-2 p-1.5 shadow-md"
          style={{ backgroundColor: "#21150b", borderColor: "var(--gold)" }}
        >
          <div className="border p-5 sm:p-7" style={{ borderColor: "rgba(229,184,92,0.4)" }}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5b85c]/25 pb-4">
              <div>
                <span
                  className="font-sans-ui inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
                  style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
                >
                  <Trophy className="h-3.5 w-3.5" />
                  Thinglhang Sports Desk
                </span>
                <h1 className="font-display mt-2.5 text-3xl font-black text-[#faf3e6] sm:text-4xl">
                  District Match Center &amp; Athletics
                </h1>
              </div>
              <p className="font-sans-ui text-xs text-[#dec9a8]">
                Inter-village football, bamboo archery, badminton &amp; hill marathons
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredMatches.map((m) => (
                <div
                  key={m.id}
                  className="flex flex-col justify-between border p-4"
                  style={{
                    backgroundColor: "var(--cream)",
                    borderColor: "var(--gold)",
                    color: "var(--ink)",
                  }}
                >
                  <div>
                    <div className="font-sans-ui flex items-center justify-between gap-2 text-[10px] font-bold tracking-wider uppercase">
                      <span style={{ color: "var(--red)" }}>{m.sport}</span>
                      <span
                        className="px-2 py-0.5"
                        style={{
                          backgroundColor:
                            m.status === "Upcoming" ? "var(--gold-pale)" : "var(--ink)",
                          color: m.status === "Upcoming" ? "#1b1209" : "#e5b85c",
                        }}
                      >
                        {m.status}
                      </span>
                    </div>
                    <p className="font-sans-ui mt-1.5 text-[11px] font-semibold" style={{ color: "var(--muted)" }}>
                      {m.tournament}
                    </p>
                    <div className="font-display mt-2.5 text-base font-black">
                      <p>{m.home_team}</p>
                      <p className="text-xs font-medium italic" style={{ color: "var(--muted)" }}>
                        vs
                      </p>
                      <p>{m.away_team}</p>
                    </div>
                  </div>

                  <div className="mt-3 border-t pt-2.5" style={{ borderColor: "var(--border)" }}>
                    <p className="font-sans-ui text-sm font-black" style={{ color: "var(--red)" }}>
                      {m.score}
                    </p>
                    <p className="font-sans-ui mt-1 flex items-center gap-1 text-[11px]" style={{ color: "var(--muted)" }}>
                      <MapPin className="h-3 w-3" /> {m.venue} • {m.match_date}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Lead Sports Story */}
        {leadStory && (
          <article
            className="grid grid-cols-1 border border-t-4 lg:grid-cols-12"
            style={{
              backgroundColor: "var(--cream)",
              borderColor: "var(--border-dark)",
              borderTopColor: "var(--red)",
            }}
          >
            {leadStory.image_url && (
              <div className="border-b p-4 lg:col-span-5 lg:border-r lg:border-b-0" style={{ borderColor: "var(--border)" }}>
                <div className="aspect-[16/10] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                  <img
                    src={leadStory.image_url}
                    alt={pickLang(lang, leadStory.title_en, leadStory.title_kuki)}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            )}

            <div className={`p-6 sm:p-8 ${leadStory.image_url ? "lg:col-span-7" : "lg:col-span-12"}`}>
              <div className="font-sans-ui flex items-center gap-2 text-xs font-bold tracking-widest uppercase">
                <span className="px-2 py-0.5 text-white" style={{ backgroundColor: "var(--red)" }}>
                  {leadStory.sport}
                </span>
                <span style={{ color: "var(--muted)" }}>• {leadStory.district}</span>
              </div>

              <h2 className="font-display mt-3 text-2xl font-black sm:text-3xl" style={{ color: "var(--ink)" }}>
                {pickLang(lang, leadStory.title_en, leadStory.title_kuki)}
              </h2>
              <p className="mt-2 border-l-3 pl-3 text-sm italic" style={{ borderColor: "var(--gold)", color: "var(--ink-light)" }}>
                {pickLang(lang, leadStory.excerpt_en, leadStory.excerpt_kuki)}
              </p>
              <div className="mt-4 space-y-3 text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
                {leadStory.body_en.split("\n\n").map((p, i) => (
                  <p key={i} className={i === 0 ? "broadsheet-dropcap" : ""}>
                    {p}
                  </p>
                ))}
              </div>
              <p className="font-sans-ui mt-4 flex items-center gap-2 text-xs" style={{ color: "var(--muted)" }}>
                <Calendar className="h-3.5 w-3.5" />
                {leadStory.author} • {leadStory.published_at}
              </p>
            </div>
          </article>
        )}

        <LocalAdsSection ads={allAds} variant="leaderboard" />

        {otherStories.length > 0 && (
          <section>
            <h2
              className="font-display mb-4 border-b-2 pb-2 text-2xl font-black"
              style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
            >
              More Sports Coverage
            </h2>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {otherStories.map((st) => (
                <article
                  key={st.id}
                  className="border p-5"
                  style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
                >
                  {st.image_url && (
                    <div className="mb-3 aspect-[16/10] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                      <img
                        src={st.image_url}
                        alt={pickLang(lang, st.title_en, st.title_kuki)}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <span className="font-sans-ui text-[11px] font-bold tracking-wider uppercase" style={{ color: "var(--red)" }}>
                    {st.sport} • {st.district}
                  </span>
                  <h3 className="font-display mt-1.5 text-xl font-bold" style={{ color: "var(--ink)" }}>
                    {pickLang(lang, st.title_en, st.title_kuki)}
                  </h3>
                  <p className="mt-2 text-sm" style={{ color: "var(--ink-light)" }}>
                    {pickLang(lang, st.excerpt_en, st.excerpt_kuki)}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed" style={{ color: "var(--ink)" }}>
                    {st.body_en}
                  </p>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
