"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bookmark, Crown, Globe, Pause, Play } from "lucide-react";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { UI_COPY } from "@/data/i18n";
import type { Article } from "@/types/news";
import { pickLang } from "@/data/seed";

interface MastheadHeaderProps {
  breakingArticles: Article[];
  onOpenSaved?: () => void;
  onSelectArticle?: (article: Article) => void;
}

export function MastheadHeader({
  breakingArticles,
  onOpenSaved,
  onSelectArticle,
}: MastheadHeaderProps) {
  const pathname = usePathname();
  const { lang, toggleLang, savedIds, hasPremiumAccess } = useNewsPreferences();
  const t = UI_COPY[lang];
  const [tickerPaused, setTickerPaused] = useState(false);
  const [formattedDate, setFormattedDate] = useState("");

  useEffect(() => {
    setFormattedDate(
      new Intl.DateTimeFormat("en-IN", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(new Date())
    );
  }, []);

  const tickerItems =
    breakingArticles.length > 0 ? [...breakingArticles, ...breakingArticles] : [];

  return (
    <header>
      {/* Signature Hills Tri-Band Accent (Emerald • Marigold • Crimson) */}
      <div className="hills-triband" aria-hidden="true" />

      {/* Unified Broadsheet Nameplate with Left & Right Ear Boxes */}
      <div
        className="relative border-b"
        style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
      >
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-2 px-4 py-3.5 md:grid-cols-12 md:px-6 md:py-5">
          {/* Left Ear Box */}
          <div className="font-sans-ui flex items-center justify-between border-b pb-2 text-[11px] md:col-span-3 md:block md:border-b-0 md:pb-0" style={{ borderColor: "var(--border)" }}>
            <div>
              <p className="inline-flex items-center gap-1.5 font-bold tracking-wider uppercase" style={{ color: "var(--forest)" }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--forest)" }} aria-hidden="true" />
                Vol. IV • Hills Edition
              </p>
              <p
                className="min-h-[16px] font-medium tabular-nums"
                style={{ color: "var(--muted)" }}
                suppressHydrationWarning
              >
                {formattedDate}
              </p>
            </div>
            {/* Mobile language toggle inside top row */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label={lang === "en" ? "Switch language to Thadou-Kuki" : "Switch language to English"}
              className="flex min-h-[34px] items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wider uppercase transition-colors md:hidden cursor-pointer"
              style={{
                borderColor: lang === "kuki" ? "var(--red)" : "var(--forest)",
                backgroundColor: lang === "kuki" ? "var(--red)" : "var(--forest-soft)",
                color: lang === "kuki" ? "#ffffff" : "var(--forest-deep)",
              }}
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              <span>{lang === "en" ? "Kuki" : "EN"}</span>
            </button>
          </div>

          {/* Centered Broadsheet Nameplate */}
          <div className="text-center md:col-span-6">
            <Link href="/" className="inline-block">
              <span
                className="font-display block text-3xl leading-none font-black tracking-tight sm:text-5xl"
                style={{ color: "var(--ink)" }}
              >
                Thinglhang <span style={{ color: "var(--red)" }}>Post</span>
              </span>
            </Link>
            <div className="mt-1.5 flex items-center justify-center gap-2.5">
              <span className="hidden h-[2px] w-7 rounded-full sm:inline-block" style={{ backgroundColor: "var(--forest)" }} aria-hidden="true" />
              <p className="text-xs font-medium italic sm:text-[13px]" style={{ color: "var(--ink-light)" }}>
                “{t.tagline}”
              </p>
              <span className="hidden h-[2px] w-7 rounded-full sm:inline-block" style={{ backgroundColor: "var(--gold-bright)" }} aria-hidden="true" />
            </div>
          </div>

          {/* Right Ear Box (Desktop) */}
          <div className="hidden items-center justify-end gap-2 md:col-span-3 md:flex">
            <button
              type="button"
              onClick={toggleLang}
              className="font-sans-ui flex min-h-[36px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer"
              style={{
                borderColor: lang === "kuki" ? "var(--red)" : "var(--forest)",
                backgroundColor: lang === "kuki" ? "var(--red)" : "var(--forest-soft)",
                color: lang === "kuki" ? "#ffffff" : "var(--forest-deep)",
              }}
              aria-label={lang === "en" ? "Switch language to Thadou-Kuki" : "Switch language to English"}
            >
              <Globe className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === "en" ? "EN → Kuki" : "Kuki → EN"}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Breaking Wire Ticker (Aligned inside max-w-6xl, pausable per WCAG 2.2.2) */}
      {tickerItems.length > 0 && (
        <div
          className="border-b"
          style={{ backgroundColor: "var(--ticker-bg)", borderColor: "#5e1111" }}
        >
          <div className="mx-auto flex h-9 max-w-6xl items-center px-3 md:px-6">
            <div
              className="font-sans-ui z-10 flex h-full shrink-0 items-center px-3 text-[11px] font-bold tracking-widest uppercase"
              style={{ backgroundColor: "var(--gold-bright)", color: "#1b1209" }}
            >
              {t.breaking}
            </div>
            <div className="relative flex-1 overflow-hidden pl-4">
              <div
                className={`animate-ticker font-sans-ui text-xs font-medium ${
                  tickerPaused ? "ticker-paused" : ""
                }`}
              >
                {tickerItems.map((art, idx) =>
                  onSelectArticle ? (
                    <button
                      key={`${art.id}-${idx}`}
                      type="button"
                      onClick={() => onSelectArticle(art)}
                      className="mr-8 inline-flex items-center gap-2 whitespace-nowrap text-[#faf3e6] hover:underline cursor-pointer"
                    >
                      <span style={{ color: "var(--gold-bright)" }} aria-hidden="true">◆</span>
                      <span>{pickLang(lang, art.title_en, art.title_kuki)}</span>
                    </button>
                  ) : (
                    <Link
                      key={`${art.id}-${idx}`}
                      href={`/article/${art.slug}`}
                      className="mr-8 inline-flex items-center gap-2 whitespace-nowrap text-[#faf3e6] hover:underline"
                    >
                      <span style={{ color: "var(--gold-bright)" }} aria-hidden="true">◆</span>
                      <span>{pickLang(lang, art.title_en, art.title_kuki)}</span>
                    </Link>
                  )
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setTickerPaused((p) => !p)}
              aria-pressed={tickerPaused}
              aria-label={tickerPaused ? "Resume breaking news ticker" : "Pause breaking news ticker"}
              className="ml-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-sm border border-[#faf3e6]/40 text-[#faf3e6] transition-colors hover:bg-white/10 cursor-pointer"
            >
              {tickerPaused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            </button>
          </div>
        </div>
      )}

      {/* Sticky Publication Nav Bar */}
      <nav
        aria-label="Primary navigation"
        className="sticky top-0 z-40 h-11 border-b-2"
        style={{ backgroundColor: "var(--nav-bg)", borderColor: "var(--gold)" }}
      >
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-3 md:px-6">
          <div className="flex h-full min-w-0 items-center gap-1 overflow-x-auto no-scrollbar">
            {[
              { href: "/", label: t.frontPage },
              { href: "/sahei", label: t.saheiMagazine },
              { href: "/sports", label: t.sports },
              { href: "/jobs", label: t.jobs },
              { href: "/schemes", label: t.schemes },
              { href: "/weather", label: t.weather },
              { href: "/about", label: t.about },
              { href: "/distribution", label: t.distribution },
            ].map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`font-sans-ui flex h-full shrink-0 items-center border-b-2 px-3 text-xs font-semibold tracking-widest uppercase transition-colors ${
                    active
                      ? "border-[#e5b85c] text-[#e5b85c]"
                      : "border-transparent text-[#f5ecdb] hover:text-[#e5b85c]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2 pl-2">
            {onOpenSaved && (
              <div className="hidden md:flex items-center">
                <button
                  type="button"
                  onClick={onOpenSaved}
                  className="font-sans-ui flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-medium text-[#f5ecdb] transition-colors hover:bg-white/10 hover:text-[#e5b85c] cursor-pointer"
                >
                  <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">
                    {t.saved} ({savedIds.length})
                  </span>
                </button>
              </div>
            )}

            <Link
              href="/subscribe"
              className="font-sans-ui inline-flex shrink-0 items-center gap-1.5 rounded-sm px-3 py-1 text-[11px] font-bold tracking-wider uppercase transition-opacity hover:opacity-90"
              style={{
                backgroundColor: hasPremiumAccess ? "#1b7a3d" : "#e5b85c",
                color: hasPremiumAccess ? "#ffffff" : "#1b1209",
              }}
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{hasPremiumAccess ? "Active Pass" : t.subscribe}</span>
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
