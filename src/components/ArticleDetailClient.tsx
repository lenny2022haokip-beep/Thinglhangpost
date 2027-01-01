"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Bookmark, Clock, Copy, Crown, Printer, Share2 } from "lucide-react";
import type { Article, LocalAd } from "@/types/news";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { UI_COPY } from "@/data/i18n";
import { pickLang } from "@/data/seed";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import { MastheadHeader } from "./MastheadHeader";
import { MobileBottomNav } from "./MobileBottomNav";
import { SiteFooter } from "./SiteFooter";
import { PaywallCard } from "./PaywallCard";
import { QuoteCardModal } from "./QuoteCardModal";
import { LocalAdsSection } from "./LocalAdsSection";

interface ArticleDetailClientProps {
  article: Article;
  relatedArticles: Article[];
  localAds: LocalAd[];
}

export function ArticleDetailClient({
  article: initialArticle,
  relatedArticles,
  localAds: initialLocalAds,
}: ArticleDetailClientProps) {
  const { lang, savedIds, toggleSaveArticle, hasPremiumAccess, showToast } = useNewsPreferences();
  const t = UI_COPY[lang];
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    setLocalCms(readLocalCms());
  }, []);

  const article =
    localCms.articles.find(
      (a) => a.id === initialArticle.id || a.slug === initialArticle.slug
    ) || initialArticle;
  const localAds = mergeCmsList("localAds", initialLocalAds, localCms);

  const isSaved = savedIds.includes(article.id);
  const title = pickLang(lang, article.title_en, article.title_kuki);
  const excerpt = pickLang(lang, article.excerpt_en, article.excerpt_kuki);
  const body = pickLang(lang, article.body_en, article.body_kuki);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast("Article link copied to clipboard");
    } catch {
      showToast("Copy link from your browser address bar");
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main id="main-content" className="mx-auto max-w-4xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Front Page
          </Link>

          <div className="font-sans-ui flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
              style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)", color: "var(--ink)" }}
            >
              <Copy className="h-3.5 w-3.5" />
              Copy Link
            </button>
            <button
              type="button"
              onClick={() => setQuoteOpen(true)}
              className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
              style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)", color: "var(--ink)" }}
            >
              <Share2 className="h-3.5 w-3.5" />
              {t.shareQuote}
            </button>
            <button
              type="button"
              onClick={() => {
                toggleSaveArticle(article.id);
                showToast(isSaved ? "Removed from Saved" : "Saved to Reading List");
              }}
              className="inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
              style={{
                backgroundColor: isSaved ? "var(--gold-bright)" : "var(--cream)",
                borderColor: "var(--border-dark)",
                color: "var(--ink)",
              }}
            >
              <Bookmark className="h-3.5 w-3.5" />
              {isSaved ? "Saved" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="hidden sm:inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
              style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)", color: "var(--ink)" }}
            >
              <Printer className="h-3.5 w-3.5" />
              Print
            </button>
          </div>
        </div>

        <article
          className="border border-t-4 p-6 sm:p-10"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border-dark)",
            borderTopColor: "var(--red)",
          }}
        >
          <div className="font-sans-ui mb-3 flex flex-wrap items-center gap-2 text-xs font-bold tracking-widest uppercase">
            <Link
              href={`/?district=${article.district}`}
              className="px-2.5 py-0.5 text-white hover:opacity-90"
              style={{ backgroundColor: "var(--red)" }}
            >
              {article.district}
            </Link>
            {article.cso_tag && (
              <span
                className="px-2.5 py-0.5"
                style={{ backgroundColor: "var(--gold-bright)", color: "#1b1209" }}
              >
                {article.cso_tag}
              </span>
            )}
            {article.is_premium && (
              <span
                className="inline-flex items-center gap-1 px-2.5 py-0.5"
                style={{ backgroundColor: "var(--gold-pale)", color: "#1b1209" }}
              >
                <Crown className="h-3 w-3" />
                Subscriber
              </span>
            )}
          </div>

          <h1
            className="font-display text-3xl leading-tight font-black sm:text-5xl"
            style={{ color: "var(--ink)" }}
          >
            {title}
          </h1>

          <p
            className="mt-4 border-l-4 pl-4 text-base italic sm:text-lg"
            style={{ borderColor: "var(--gold)", color: "var(--ink-light)" }}
          >
            {excerpt}
          </p>

          <div
            className="font-sans-ui mt-5 flex flex-wrap items-center gap-4 border-y py-3 text-xs"
            style={{ borderColor: "var(--border)", color: "var(--muted)" }}
          >
            <span className="font-semibold" style={{ color: "var(--ink)" }}>
              By {article.author_name}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.read_minutes} {t.minutesRead}
            </span>
            <span>
              {new Date(article.published_at).toLocaleDateString("en-IN", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          {article.image_url && (
            <figure
              className="mt-6 border p-2"
              style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
            >
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src={article.image_url}
                  alt={article.image_caption || title}
                  className="h-full w-full object-cover"
                />
              </div>
              {(article.image_caption || article.image_credit) && (
                <figcaption
                  className="font-sans-ui flex flex-wrap items-center justify-between gap-2 px-1 pt-2 text-xs"
                  style={{ color: "var(--muted)" }}
                >
                  <span>{article.image_caption}</span>
                  {article.image_credit && (
                    <span className="font-bold uppercase">Photo: {article.image_credit}</span>
                  )}
                </figcaption>
              )}
            </figure>
          )}

          <div className="mt-7 space-y-5 leading-relaxed" style={{ color: "var(--ink)" }}>
            {article.is_premium && !hasPremiumAccess ? (
              <>
                <p className="broadsheet-dropcap">{body.split("\n\n")[0]}</p>
                <PaywallCard contextTitle="Unlock the full dispatch with a ₹60/mo Pass or 1-Month Exemption" />
              </>
            ) : (
              body.split("\n\n").map((para, idx) => (
                <p key={idx} className={idx === 0 ? "broadsheet-dropcap" : ""}>
                  {para}
                </p>
              ))
            )}
          </div>

          {article.quote_highlight && (
            <blockquote
              className="my-7 border-l-4 p-5 font-display text-xl italic"
              style={{
                backgroundColor: "var(--paper-dark)",
                borderColor: "var(--red)",
                color: "var(--ink)",
              }}
            >
              “{article.quote_highlight}”
            </blockquote>
          )}
        </article>

        {/* Local Ads Strip on Article Pages */}
        <div className="mt-8">
          <LocalAdsSection ads={localAds} variant="leaderboard" />
        </div>

        {/* Related Dispatches */}
        {relatedArticles.length > 0 && (
          <section className="mt-10">
            <h2
              className="font-display mb-4 border-b-2 pb-2 text-2xl font-black"
              style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
            >
              More Regional Dispatches
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {relatedArticles.map((rel) => (
                <Link
                  key={rel.id}
                  href={`/article/${rel.slug}`}
                  className="flex flex-col justify-between border p-4 transition-shadow hover:shadow-md"
                  style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
                >
                  <div>
                    <span
                      className="font-sans-ui text-[11px] font-bold tracking-wider uppercase"
                      style={{ color: "var(--red)" }}
                    >
                      {rel.district}
                    </span>
                    <h3
                      className="font-display mt-1 text-base leading-snug font-bold hover:underline"
                      style={{ color: "var(--ink)" }}
                    >
                      {pickLang(lang, rel.title_en, rel.title_kuki)}
                    </h3>
                  </div>
                  <span className="font-sans-ui mt-3 text-[11px] font-bold uppercase" style={{ color: "var(--muted)" }}>
                    {rel.read_minutes} {t.minutesRead} →
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      <SiteFooter />
      <MobileBottomNav />
      <QuoteCardModal article={quoteOpen ? article : null} onClose={() => setQuoteOpen(false)} />
    </div>
  );
}
