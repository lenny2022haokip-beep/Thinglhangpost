"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bookmark, Clock, Copy, Crown, ExternalLink, Share2, X } from "lucide-react";
import type { Article } from "@/types/news";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { UI_COPY } from "@/data/i18n";
import { pickLang } from "@/data/seed";
import { PaywallCard } from "./PaywallCard";

interface ArticleModalProps {
  article: Article | null;
  onClose: () => void;
  onOpenQuoteCard: (article: Article) => void;
}

export function ArticleModal({ article, onClose, onOpenQuoteCard }: ArticleModalProps) {
  const { lang, savedIds, toggleSaveArticle, hasPremiumAccess, showToast } = useNewsPreferences();
  const t = UI_COPY[lang];
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [readProgress, setReadProgress] = useState(0);

  useEffect(() => {
    if (!article) return;
    setReadProgress(0);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const isSaved = savedIds.includes(article.id);
  const title = pickLang(lang, article.title_en, article.title_kuki);
  const excerpt = pickLang(lang, article.excerpt_en, article.excerpt_kuki);
  const body = pickLang(lang, article.body_en, article.body_kuki);

  const handleScroll = () => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    const max = scrollHeight - clientHeight;
    setReadProgress(max > 0 ? Math.min(100, (scrollTop / max) * 100) : 100);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="article-modal-title"
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden border-t-4 shadow-2xl sm:h-auto sm:max-h-[90vh] sm:max-w-3xl"
        style={{ backgroundColor: "var(--cream)", borderColor: "var(--red)" }}
      >
        {/* Reading Progress Bar */}
        <div className="h-1 w-full" style={{ backgroundColor: "var(--paper-dark)" }} aria-hidden="true">
          <div
            className="h-full transition-[width] duration-150 ease-out"
            style={{ width: `${readProgress}%`, backgroundColor: "var(--gold)" }}
          />
        </div>

        {/* Top Bar */}
        <div
          className="font-sans-ui flex items-center justify-between gap-2 border-b px-4 py-3 sm:px-5"
          style={{ borderColor: "var(--border)" }}
        >
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs font-semibold uppercase">
            <span
              className="px-2 py-0.5 text-white"
              style={{ backgroundColor: "var(--red)" }}
            >
              {article.district}
            </span>
            {article.cso_tag && (
              <span
                className="px-2 py-0.5"
                style={{ backgroundColor: "var(--gold)", color: "#1a1208" }}
              >
                {article.cso_tag}
              </span>
            )}
            {article.is_premium && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5"
                style={{ backgroundColor: "var(--gold-pale)", color: "#1a1208" }}
              >
                <Crown className="h-3 w-3" aria-hidden="true" />
                Subscriber
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href={`/article/${article.slug}`}
              className="flex min-h-[34px] items-center gap-1 border px-2.5 py-1 text-xs font-semibold uppercase"
              style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
              aria-label="Open full article page"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Full Page</span>
            </Link>

            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    `${window.location.origin}/article/${article.slug}`
                  );
                  showToast("Article link copied");
                } catch {
                  showToast("Open Full Page to copy URL");
                }
              }}
              className="flex min-h-[34px] items-center gap-1 border px-2.5 py-1 text-xs font-semibold uppercase cursor-pointer"
              style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
              aria-label="Copy article link"
            >
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onOpenQuoteCard(article)}
              className="flex min-h-[34px] items-center gap-1 border px-2.5 py-1 text-xs font-semibold uppercase cursor-pointer"
              style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
              aria-label={t.shareQuote}
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{t.shareQuote}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                toggleSaveArticle(article.id);
                showToast(isSaved ? "Removed from Saved" : "Saved to Reading List");
              }}
              className="flex min-h-[34px] items-center gap-1 border px-2.5 py-1 text-xs font-semibold uppercase cursor-pointer"
              style={{
                borderColor: isSaved ? "var(--gold)" : "var(--border-dark)",
                backgroundColor: isSaved ? "var(--gold-bright)" : "transparent",
                color: "var(--ink)",
              }}
              aria-pressed={isSaved}
              aria-label={isSaved ? "Remove from saved articles" : "Save article"}
            >
              <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">{isSaved ? "Saved" : "Save"}</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="flex min-h-[34px] min-w-[34px] items-center justify-center p-1 cursor-pointer"
              style={{ color: "var(--ink)" }}
              aria-label="Close article"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Article Content */}
        <div ref={scrollRef} onScroll={handleScroll} className="overscroll-contain overflow-y-auto px-5 py-6 sm:px-10">
          <h2
            id="article-modal-title"
            className="font-display text-2xl leading-tight font-black sm:text-4xl"
            style={{ color: "var(--ink)" }}
          >
            {title}
          </h2>

          <p
            className="mt-3 border-l-3 pl-4 text-base italic"
            style={{ borderColor: "var(--gold)", color: "var(--ink-light)" }}
          >
            {excerpt}
          </p>

          <div
            className="font-sans-ui mt-4 flex flex-wrap items-center gap-4 border-y py-2.5 text-xs"
            style={{ borderColor: "var(--border)", color: "var(--muted)" }}
          >
            <span>By {article.author_name}</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.read_minutes} {t.minutesRead}
            </span>
            <span>{new Date(article.published_at).toLocaleDateString("en-IN")}</span>
          </div>

          {article.image_url && (
            <figure
              className="mt-5 border p-2"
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
                  className="font-sans-ui flex flex-wrap items-center justify-between gap-2 px-1 pt-2 text-[11px]"
                  style={{ color: "var(--muted)" }}
                >
                  <span>{article.image_caption}</span>
                  {article.image_credit && (
                    <span className="font-semibold uppercase">Photo: {article.image_credit}</span>
                  )}
                </figcaption>
              )}
            </figure>
          )}

          <div className="mt-6 space-y-4 leading-relaxed" style={{ color: "var(--ink)" }}>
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
              className="my-6 border-l-4 p-4 font-display text-lg italic"
              style={{
                backgroundColor: "var(--paper-dark)",
                borderColor: "var(--red)",
                color: "var(--ink)",
              }}
            >
              “{article.quote_highlight}”
            </blockquote>
          )}
        </div>
      </div>
    </div>
  );
}

