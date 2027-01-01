"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Bookmark,
  Camera,
  Clock,
  Crown,
  ExternalLink,
  RotateCcw,
  Share2,
  X,
} from "lucide-react";
import type {
  Article,
  AudioBriefing,
  DistrictSlug,
  LocalAd,
  SaheiIssue,
} from "@/types/news";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { UI_COPY } from "@/data/i18n";
import { pickLang } from "@/data/seed";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import { MastheadHeader } from "./MastheadHeader";
import { DistrictFilterBar } from "./DistrictFilterBar";
import { AudioBriefingPlayer } from "./AudioBriefingPlayer";
import { LocalAdsSection } from "./LocalAdsSection";
import { ArticleModal } from "./ArticleModal";
import { QuoteCardModal } from "./QuoteCardModal";
import { MobileBottomNav } from "./MobileBottomNav";
import { SiteFooter } from "./SiteFooter";

interface NewsroomClientProps {
  initialArticles: Article[];
  initialBriefing: AudioBriefing;
  initialSaheiIssues: SaheiIssue[];
  initialLocalAds: LocalAd[];
}

export function NewsroomClient({
  initialArticles,
  initialBriefing,
  initialSaheiIssues,
  initialLocalAds,
}: NewsroomClientProps) {
  const { lang, savedIds, toggleSaveArticle, hasPremiumAccess, showToast } = useNewsPreferences();
  const t = UI_COPY[lang];

  const [activeDistrict, setActiveDistrict] = useState<DistrictSlug>("all");
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    setLocalCms(readLocalCms());
    const params = new URLSearchParams(window.location.search);
    const d = params.get("district");
    if (
      d === "churachandpur" ||
      d === "kangpokpi" ||
      d === "jiribam" ||
      d === "chandel" ||
      d === "all"
    ) {
      setActiveDistrict(d);
    }
  }, []);

  const handleSelectDistrict = (district: DistrictSlug) => {
    setActiveDistrict(district);
    const url = district === "all" ? "/" : `/?district=${district}`;
    window.history.replaceState(null, "", url);
  };

  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [quoteArticle, setQuoteArticle] = useState<Article | null>(null);
  const [savedOpen, setSavedOpen] = useState(false);

  useEffect(() => {
    if (!savedOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSavedOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [savedOpen]);

  const allArticles = useMemo(
    () => mergeCmsList("articles", initialArticles, localCms),
    [localCms, initialArticles]
  );
  const allAds = useMemo(
    () => mergeCmsList("localAds", initialLocalAds, localCms),
    [localCms, initialLocalAds]
  );
  const allSahei = useMemo(
    () => mergeCmsList("saheiIssues", initialSaheiIssues, localCms),
    [localCms, initialSaheiIssues]
  );
  const activeBriefing =
    mergeCmsList("audioBriefings", [initialBriefing], localCms)[0] || initialBriefing;

  const districtCounts = useMemo(() => {
    const counts: Record<string, number> = { all: allArticles.length };
    for (const a of allArticles) {
      counts[a.district] = (counts[a.district] || 0) + 1;
    }
    return counts;
  }, [allArticles]);

  const filteredArticles = useMemo(() => {
    return allArticles.filter(
      (a) => activeDistrict === "all" || a.district === activeDistrict
    );
  }, [allArticles, activeDistrict]);

  const breakingArticles = useMemo(
    () => allArticles.filter((a) => a.is_breaking),
    [allArticles]
  );

  const featuredArticle =
    filteredArticles.find((a) => a.is_featured) || filteredArticles[0] || null;
  const secondaryArticles = filteredArticles.filter((a) => a.id !== featuredArticle?.id);
  const topGridArticles = secondaryArticles.slice(0, 3);
  const lowerGridArticles = secondaryArticles.slice(3);
  const isFiltered = activeDistrict !== "all";

  const savedArticles = useMemo(
    () => allArticles.filter((a) => savedIds.includes(a.id)),
    [allArticles, savedIds]
  );

  const getDistrictColors = (district: string) => {
    switch (district) {
      case "kangpokpi":
        return { bg: "var(--forest-soft)", text: "var(--forest)", solid: "var(--forest)", solidText: "#ffffff" };
      case "jiribam":
        return { bg: "var(--gold-pale)", text: "#7a4e00", solid: "var(--gold-bright)", solidText: "#172019" };
      case "chandel":
        return { bg: "var(--indigo-soft)", text: "var(--indigo)", solid: "var(--indigo)", solidText: "#ffffff" };
      default:
        return { bg: "var(--red-soft)", text: "var(--red)", solid: "var(--red)", solidText: "#ffffff" };
    }
  };

  const renderArticleCard = (art: Article) => {
    const isSaved = savedIds.includes(art.id);
    const cardTitle = pickLang(lang, art.title_en, art.title_kuki);
    const dc = getDistrictColors(art.district);
    return (
      <article
        key={art.id}
        className="editorial-card flex h-full flex-col justify-between overflow-hidden border p-4 sm:p-5"
        style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
      >
        <div>
          {art.image_url && (
            <button
              type="button"
              onClick={() => setSelectedArticle(art)}
              aria-label={`Read article: ${cardTitle}`}
              className="mb-3.5 block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-lg border p-0 text-left"
              style={{ borderColor: "var(--border)" }}
            >
              <img
                src={art.image_url}
                alt={art.image_caption || cardTitle}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.04]"
              />
            </button>
          )}
          <div className="font-sans-ui mb-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold tracking-wider uppercase">
            <span
              className="rounded-full px-2.5 py-0.5 text-[10px]"
              style={{ backgroundColor: dc.bg, color: dc.text }}
            >
              {art.district}
            </span>
            <div className="flex items-center gap-1.5">
              {art.is_premium && (
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px]"
                  style={{ backgroundColor: "var(--gold-bright)", color: "#172019" }}
                >
                  <Crown className="h-3 w-3" aria-hidden="true" />
                  Subscriber
                </span>
              )}
              {art.cso_tag && (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px]"
                  style={{ backgroundColor: "var(--paper-dark)", color: "var(--ink)" }}
                >
                  {art.cso_tag}
                </span>
              )}
            </div>
          </div>

          <h3 className="font-display text-lg leading-snug font-bold" style={{ color: "var(--ink)" }}>
            <button
              type="button"
              onClick={() => setSelectedArticle(art)}
              className="cursor-pointer text-left hover:underline"
            >
              {cardTitle}
            </button>
          </h3>

          <p
            className="mt-2 line-clamp-3 text-sm leading-relaxed"
            style={{ color: "var(--ink-light)" }}
          >
            {pickLang(lang, art.excerpt_en, art.excerpt_kuki)}
          </p>
        </div>

        <div
          className="font-sans-ui mt-4 flex items-center justify-between border-t pt-3 text-xs"
          style={{ borderColor: "var(--border)", color: "var(--muted)" }}
        >
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {art.read_minutes} {t.minutesRead}
          </span>
          <div className="flex items-center gap-1">
            <Link
              href={`/article/${art.slug}`}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center hover:opacity-75"
              aria-label={`Open full article page for ${cardTitle}`}
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setQuoteArticle(art)}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center hover:opacity-75 cursor-pointer"
              aria-label={`${t.shareQuote} for ${cardTitle}`}
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => {
                toggleSaveArticle(art.id);
                showToast(isSaved ? "Removed from Saved" : "Saved to Reading List");
              }}
              className="flex min-h-[36px] min-w-[36px] items-center justify-center hover:opacity-75 cursor-pointer"
              style={{ color: isSaved ? "var(--red)" : "var(--muted)" }}
              aria-pressed={isSaved}
              aria-label={isSaved ? `Remove ${cardTitle} from saved` : `Save ${cardTitle}`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`} aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader
        breakingArticles={breakingArticles}
        onOpenSaved={() => setSavedOpen(true)}
        onSelectArticle={setSelectedArticle}
      />

      <DistrictFilterBar
        activeDistrict={activeDistrict}
        onSelectDistrict={handleSelectDistrict}
        counts={districtCounts}
      />

      <main id="main-content" className="mx-auto max-w-6xl space-y-4 px-3 py-3 sm:space-y-5 sm:px-4 md:px-6 md:py-4">
        {/* 1. HERO SECTION — Immediately Visible Above the Fold */}
        {featuredArticle ? (
          <section
            className="editorial-card grid grid-cols-1 border lg:grid-cols-12"
            style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)" }}
          >
            {/* Lead Story (Balanced Headline + Photo + Deck + Excerpt) */}
            <article
              className="relative flex flex-col justify-between border-b p-4 sm:p-6 lg:col-span-8 lg:border-r lg:border-b-0"
              style={{ borderColor: "var(--border)" }}
            >
              <div
                className="absolute top-0 bottom-0 left-0 w-1"
                style={{ backgroundColor: "var(--red)" }}
                aria-hidden="true"
              />

              <div>
                <div className="font-sans-ui mb-2.5 flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
                  <span
                    className="rounded-full px-3 py-0.5 text-white"
                    style={{ backgroundColor: getDistrictColors(featuredArticle.district).solid, color: getDistrictColors(featuredArticle.district).solidText }}
                  >
                    Lead Dispatch • {featuredArticle.district}
                  </span>
                  {featuredArticle.cso_tag && (
                    <span
                      className="rounded-full px-2.5 py-0.5"
                      style={{ backgroundColor: "var(--gold-pale)", color: "#172019" }}
                    >
                      {featuredArticle.cso_tag}
                    </span>
                  )}
                  <span className="tabular-nums" style={{ color: "var(--muted)" }}>
                    • {featuredArticle.read_minutes} {t.minutesRead}
                  </span>
                </div>

                {/* Proportional Headline (h1 reserved for main lead story on front page) */}
                <h1
                  className="font-display text-xl leading-snug font-black tracking-tight sm:text-2xl lg:text-[29px]"
                  style={{ color: "var(--ink)" }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(featuredArticle)}
                    className="cursor-pointer text-left hover:underline"
                  >
                    {pickLang(lang, featuredArticle.title_en, featuredArticle.title_kuki)}
                  </button>
                </h1>

                {/* Side-by-side Photo + Story Excerpt inside Hero */}
                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-12">
                  {featuredArticle.image_url && (
                    <figure
                      className="rounded-lg border p-1.5 md:col-span-6"
                      style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(featuredArticle)}
                        aria-label={`Read lead story: ${pickLang(lang, featuredArticle.title_en, featuredArticle.title_kuki)}`}
                        className="block aspect-[16/10] w-full cursor-pointer overflow-hidden rounded-md p-0 text-left"
                      >
                        <img
                          src={featuredArticle.image_url}
                          alt={
                            featuredArticle.image_caption ||
                            pickLang(lang, featuredArticle.title_en, featuredArticle.title_kuki)
                          }
                          className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                        />
                      </button>
                      {featuredArticle.image_caption && (
                        <figcaption
                          className="font-sans-ui px-1 pt-1.5 text-[11px] leading-snug"
                          style={{ color: "var(--muted)" }}
                        >
                          {featuredArticle.image_caption}
                        </figcaption>
                      )}
                    </figure>
                  )}

                  <div className={featuredArticle.image_url ? "md:col-span-6" : "md:col-span-12"}>
                    <p
                      className="border-l-3 pl-3 text-sm italic"
                      style={{ borderColor: "var(--forest)", color: "var(--ink-light)" }}
                    >
                      {pickLang(lang, featuredArticle.excerpt_en, featuredArticle.excerpt_kuki)}
                    </p>
                    <p
                      className="broadsheet-dropcap mt-3 text-sm leading-relaxed"
                      style={{ color: "var(--ink)" }}
                    >
                      {pickLang(lang, featuredArticle.body_en, featuredArticle.body_kuki).slice(
                        0,
                        230
                      )}
                      …
                    </p>
                  </div>
                </div>
              </div>

              <div
                className="font-sans-ui mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-xs"
                style={{ borderColor: "var(--border)", color: "var(--muted)" }}
              >
                <span className="font-semibold" style={{ color: "var(--ink-light)" }}>
                  By {featuredArticle.author_name}
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuoteArticle(featuredArticle)}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase transition-colors hover:bg-black/5 cursor-pointer"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.shareQuote}
                  </button>
                  <Link
                    href={`/article/${featuredArticle.slug}`}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold uppercase transition-colors hover:bg-black/5"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Permalink
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedArticle(featuredArticle)}
                    className="min-h-[36px] rounded-full px-4 py-1 text-[11px] font-bold uppercase text-white transition-opacity hover:opacity-90 cursor-pointer"
                    style={{ backgroundColor: "var(--forest)" }}
                  >
                    {t.readMore}
                  </button>
                </div>
              </div>
            </article>

            {/* Right Sidebar: Latest Hill Wire + Sahei Quick Peek */}
            <aside className="flex flex-col justify-between p-4 sm:p-5 lg:col-span-4">
              <div>
                <h2
                  className="font-sans-ui mb-3 flex items-center gap-2 border-b pb-2 text-xs font-bold tracking-widest uppercase"
                  style={{ borderColor: "var(--border)", color: "var(--red)" }}
                >
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--red)" }} aria-hidden="true" />
                  Latest Hill Wire
                </h2>
                <div className="space-y-2.5">
                  {allArticles.slice(0, 4).map((item) => {
                    const dc = getDistrictColors(item.district);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedArticle(item)}
                        className="block w-full cursor-pointer rounded-lg border border-transparent border-b border-b-[var(--border)] px-2 py-2 text-left transition-colors hover:bg-[#f2ece0] last:border-b-transparent"
                      >
                        <div className="font-sans-ui flex items-center justify-between text-[10px] font-bold tracking-wider uppercase">
                          <span className="rounded-full px-2 py-0.5" style={{ backgroundColor: dc.bg, color: dc.text }}>
                            {item.district}
                          </span>
                          {item.is_premium && (
                            <span style={{ color: "var(--gold)" }}>★ Subscriber</span>
                          )}
                        </div>
                        <h3
                          className="font-display mt-1 text-sm leading-snug font-bold hover:underline"
                          style={{ color: "var(--ink)" }}
                        >
                          {pickLang(lang, item.title_en, item.title_kuki)}
                        </h3>
                      </button>
                    );
                  })}
                </div>
              </div>

              {allSahei[0] && (
                <Link
                  href="/sahei"
                  className="bg-sahei-banner mt-4 block rounded-xl border p-4 shadow-sm transition-transform hover:-translate-y-0.5"
                  style={{ borderColor: "var(--gold-bright)" }}
                >
                  <span className="font-sans-ui inline-flex items-center gap-1.5 text-[10px] font-bold tracking-widest text-[#f2be42] uppercase">
                    <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    Sahei Magazine • Issue #{allSahei[0].issue_number}
                  </span>
                  <p className="font-display mt-1 text-sm font-bold text-[#fffdf8]">
                    {pickLang(lang, allSahei[0].title_en, allSahei[0].title_kuki)}
                  </p>
                  <span className="font-sans-ui mt-1.5 inline-block text-[11px] font-semibold text-[#f2be42] underline">
                    Open Magazine Center →
                  </span>
                </Link>
              )}
            </aside>
          </section>
        ) : (
          <div
            className="border p-8 text-center"
            style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
          >
            <p className="text-sm" style={{ color: "var(--ink-light)" }}>
              {t.noStories}
            </p>
            {isFiltered && (
              <button
                type="button"
                onClick={() => handleSelectDistrict("all")}
                className="font-sans-ui mt-3 inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
                style={{ borderColor: "var(--gold)", color: "var(--ink)" }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Filter
              </button>
            )}
          </div>
        )}

        {/* 2. Daily 2-Minute Audio Briefing */}
        <AudioBriefingPlayer briefing={activeBriefing} />

        {/* AD SECTION 1: Featured Sponsor Leaderboard Banner */}
        <LocalAdsSection ads={allAds} variant="leaderboard" />

        {/* 3. Top Regional Dispatches Grid */}
        {topGridArticles.length > 0 && (
          <section>
            <div
              className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b-2 pb-2"
              style={{ borderColor: "var(--ink)" }}
            >
              <h2 className="font-display text-xl font-black sm:text-2xl" style={{ color: "var(--ink)" }}>
                {t.allStories}
              </h2>
              {isFiltered && (
                <button
                  type="button"
                  onClick={() => handleSelectDistrict("all")}
                  className="font-sans-ui inline-flex items-center gap-1 text-xs font-semibold uppercase underline cursor-pointer"
                  style={{ color: "var(--red)" }}
                >
                  <RotateCcw className="h-3 w-3" />
                  Show All Districts
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {topGridArticles.map(renderArticleCard)}
            </div>
          </section>
        )}

        {/* AD SECTION 2: Mid-Page Local Hill Classifieds Grid */}
        <LocalAdsSection ads={allAds} variant="classifieds" />

        {/* 5. More Regional Dispatches (Bottom Grid) */}
        {lowerGridArticles.length > 0 && (
          <section>
            <div
              className="mb-4 flex items-center justify-between border-b-2 pb-2"
              style={{ borderColor: "var(--ink)" }}
            >
              <h2 className="font-display text-xl font-black sm:text-2xl" style={{ color: "var(--ink)" }}>
                More From the Hills
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
              {lowerGridArticles.map(renderArticleCard)}
            </div>
          </section>
        )}

        {/* 6. Photo Dispatches Gallery */}
        {allArticles.some((a) => a.image_url) && (
          <section id="photo-dispatches" className="scroll-mt-28">
            <div
              className="mb-4 flex items-center justify-between border-b-2 pb-2"
              style={{ borderColor: "var(--ink)" }}
            >
              <div className="flex items-center gap-2">
                <Camera className="h-5 w-5" style={{ color: "var(--red)" }} />
                <h2 className="font-display text-xl font-black sm:text-2xl" style={{ color: "var(--ink)" }}>
                  From the Ground: Photo Dispatches
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allArticles
                .filter((a) => a.image_url)
                .map((art) => {
                  const photoTitle = art.image_caption || pickLang(lang, art.title_en, art.title_kuki);
                  return (
                    <figure
                      key={`photo-${art.id}`}
                      className="editorial-card group border p-2.5"
                      style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedArticle(art)}
                        aria-label={`Open photo dispatch: ${photoTitle}`}
                        className="block w-full cursor-pointer text-left"
                      >
                        <div className="aspect-video w-full overflow-hidden">
                          <img
                            src={art.image_url || ""}
                            alt={photoTitle}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </div>
                        <figcaption className="mt-2.5">
                          <span
                            className="font-sans-ui text-[10px] font-bold tracking-widest uppercase"
                            style={{ color: "var(--red)" }}
                          >
                            {art.district} {art.image_credit ? `• ${art.image_credit}` : ""}
                          </span>
                          <p
                            className="font-display mt-0.5 text-sm leading-snug font-bold group-hover:underline"
                            style={{ color: "var(--ink)" }}
                          >
                            {photoTitle}
                          </p>
                        </figcaption>
                      </button>
                    </figure>
                  );
                })}
            </div>
          </section>
        )}

        {/* AD SECTION 3: Regional Business Partners Showcase */}
        <LocalAdsSection ads={allAds} variant="showcase" />

        {/* 7. Sahei Magazine Center Showcase */}
        {allSahei[0] && (
          <section
            className="bg-sahei-banner relative overflow-hidden rounded-2xl border-2 p-2 shadow-xl"
            style={{
              borderColor: "var(--gold-bright)",
            }}
          >
            <div
              className="grid grid-cols-1 rounded-xl border p-6 sm:p-8 lg:grid-cols-12 lg:gap-8 lg:p-10"
              style={{ borderColor: "rgba(242, 190, 66, 0.35)" }}
            >
              {/* Framed Print Magazine Cover */}
              <div className="flex flex-col items-center justify-center lg:col-span-4">
                <Link
                  href="/sahei"
                  className="group relative block w-52 sm:w-60 transition-transform duration-300 hover:-translate-y-1"
                >
                  <div
                    className="border-2 p-2 shadow-2xl"
                    style={{
                      backgroundColor: "var(--cream)",
                      borderColor: "#e5b85c",
                      boxShadow: "10px 12px 0px rgba(166, 114, 19, 0.45)",
                    }}
                  >
                    <div
                      className="font-sans-ui mb-1.5 flex items-center justify-between border-b pb-1 text-[10px] font-bold tracking-widest uppercase"
                      style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                    >
                      <span style={{ color: "var(--red)" }}>SAHEI MAGAZINE</span>
                      <span>ISSUE #{allSahei[0].issue_number}</span>
                    </div>
                    {allSahei[0].cover_image_url && (
                      <div className="aspect-[3/4] w-full overflow-hidden">
                        <img
                          src={allSahei[0].cover_image_url}
                          alt={pickLang(
                            lang,
                            allSahei[0].title_en,
                            allSahei[0].title_kuki
                          )}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>
                    )}
                    <div
                      className="font-sans-ui mt-1.5 text-center text-[10px] font-bold tracking-widest uppercase"
                      style={{ color: "var(--muted)" }}
                    >
                      {allSahei[0].published_month} • Hills Edition
                    </div>
                  </div>
                </Link>
              </div>

              {/* Magazine Center Editorial Feature & Table of Contents */}
              <div className="mt-8 flex flex-col justify-between text-[#f5ecdb] lg:col-span-8 lg:mt-0">
                <div>
                  <div className="font-sans-ui flex flex-wrap items-center gap-2 text-xs font-bold tracking-widest uppercase">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1"
                      style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      Sahei • Magazine Center
                    </span>
                    <span
                      className="inline-flex items-center gap-1 border px-2.5 py-1"
                      style={{ borderColor: "#e5b85c", color: "#e5b85c" }}
                    >
                      <Crown className="h-3.5 w-3.5" />
                      ₹60/mo • Quarterly 1-Month Exempt
                    </span>
                  </div>

                  <h2 className="font-display mt-4 text-3xl leading-tight font-black text-[#faf3e6] sm:text-4xl">
                    {pickLang(
                      lang,
                      allSahei[0].title_en,
                      allSahei[0].title_kuki
                    )}
                  </h2>

                  <p className="mt-2 text-base italic text-[#e8d4a2]">
                    {pickLang(
                      lang,
                      allSahei[0].subtitle_en,
                      allSahei[0].subtitle_kuki
                    )}
                  </p>

                  <p className="mt-3 text-sm leading-relaxed text-[#dec9a8]">
                    {pickLang(
                      lang,
                      allSahei[0].editors_note_en,
                      allSahei[0].editors_note_kuki
                    )}
                  </p>

                  <div
                    className="mt-5 grid grid-cols-1 gap-3 border-t pt-4 sm:grid-cols-3"
                    style={{ borderColor: "rgba(229, 184, 92, 0.3)" }}
                  >
                    <div>
                      <span className="font-sans-ui text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                        01 • Culture
                      </span>
                      <p className="font-display mt-0.5 text-sm font-bold text-[#faf3e6]">
                        The Looms That Remember
                      </p>
                    </div>
                    <div>
                      <span className="font-sans-ui text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                        02 • Community
                      </span>
                      <p className="font-display mt-0.5 text-sm font-bold text-[#faf3e6]">
                        Granaries of Mutual Aid
                      </p>
                    </div>
                    <div>
                      <span className="font-sans-ui text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                        03 • Archives
                      </span>
                      <p className="font-display mt-0.5 text-sm font-bold text-[#faf3e6]">
                        {allSahei.length} Curated Editions
                      </p>
                    </div>
                  </div>
                </div>

                <div className="font-sans-ui mt-6 flex flex-wrap gap-3">
                  <Link
                    href="/sahei"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 px-6 py-2.5 text-xs font-bold tracking-widest uppercase transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
                  >
                    <BookOpen className="h-4 w-4" />
                    Enter Magazine Center
                  </Link>
                  <Link
                    href="/subscribe"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 border px-5 py-2.5 text-xs font-bold tracking-widest uppercase transition-colors"
                    style={{
                      backgroundColor: hasPremiumAccess ? "#1b7a3d" : "transparent",
                      borderColor: hasPremiumAccess ? "#1b7a3d" : "#e5b85c",
                      color: "#faf3e6",
                    }}
                  >
                    <Crown className="h-4 w-4" />
                    {hasPremiumAccess
                      ? "Subscriber Pass Active"
                      : "Subscribe ₹60/mo (1-Mo Exempt)"}
                  </Link>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <SiteFooter />

      {/* Saved Articles Drawer */}
      {savedOpen && (
        <div
          className="fixed inset-0 z-[60] flex justify-end bg-black/70"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSavedOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-drawer-title"
            className="flex h-full w-full max-w-md flex-col border-l p-5 sm:p-6"
            style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
          >
            <div
              className="flex items-center justify-between border-b pb-3"
              style={{ borderColor: "var(--border)" }}
            >
              <h2
                id="saved-drawer-title"
                className="font-display text-xl font-bold tabular-nums"
                style={{ color: "var(--ink)" }}
              >
                {t.saved} ({savedArticles.length})
              </h2>
              <button
                type="button"
                onClick={() => setSavedOpen(false)}
                className="p-2 cursor-pointer"
                style={{ color: "var(--muted)" }}
                aria-label="Close saved drawer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="overscroll-contain mt-4 flex-1 space-y-4 overflow-y-auto">
              {savedArticles.length === 0 ? (
                <p className="font-sans-ui text-xs" style={{ color: "var(--muted)" }}>
                  Select the bookmark icon on any story to save it for reading later.
                </p>
              ) : (
                savedArticles.map((art) => (
                  <div
                    key={art.id}
                    className="border-b pb-3"
                    style={{ borderColor: "var(--border)" }}
                  >
                    <h3 className="font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedArticle(art);
                          setSavedOpen(false);
                        }}
                        className="cursor-pointer text-left hover:underline"
                      >
                        {pickLang(lang, art.title_en, art.title_kuki)}
                      </button>
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleSaveArticle(art.id)}
                      className="font-sans-ui mt-1 text-[11px] underline cursor-pointer"
                      style={{ color: "var(--red)" }}
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <ArticleModal
        article={selectedArticle}
        ads={allAds}
        onClose={() => setSelectedArticle(null)}
        onOpenQuoteCard={(art) => {
          setSelectedArticle(null);
          setQuoteArticle(art);
        }}
      />

      <QuoteCardModal article={quoteArticle} onClose={() => setQuoteArticle(null)} />

      <MobileBottomNav />
    </div>
  );
}
