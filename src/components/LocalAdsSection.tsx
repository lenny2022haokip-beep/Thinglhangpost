"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight, Megaphone, Phone, Sparkles } from "lucide-react";
import type { AdSlot, LocalAd } from "@/types/news";

interface LocalAdsSectionProps {
  ads: LocalAd[];
  variant?: AdSlot | "compact";
}

export function LocalAdsSection({ ads, variant = "classifieds" }: LocalAdsSectionProps) {
  if (variant === "compact") {
    const ad = ads.find((a) => a.is_active !== false) || ads[0];
    if (!ad) return null;
    return (
      <aside
        aria-label="Sponsored notice"
        className="font-sans-ui mt-6 rounded-xl border p-4 shadow-sm"
        style={{
          backgroundColor: "var(--paper)",
          borderColor: "var(--border)",
          borderLeftWidth: "4px",
          borderLeftColor: "var(--forest)",
        }}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-widest uppercase">
              <span
                className="inline-flex items-center gap-1 rounded-full px-2 py-0.5"
                style={{ backgroundColor: "var(--forest-soft)", color: "var(--forest)" }}
              >
                <Sparkles className="h-3 w-3" aria-hidden="true" />
                {ad.badge || "Local Sponsor"}
              </span>
              <span style={{ color: "var(--muted)" }}>
                {ad.business_name} • {ad.district}
              </span>
            </div>
            <p className="font-display mt-1 text-base font-bold leading-snug" style={{ color: "var(--ink)" }}>
              {ad.headline}
            </p>
            <p className="mt-0.5 text-xs" style={{ color: "var(--ink-light)" }}>
              {ad.description}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-bold"
              style={{ borderColor: "var(--border-dark)", color: "var(--ink)", backgroundColor: "var(--cream)" }}
            >
              <Phone className="h-3 w-3" style={{ color: "var(--forest)" }} aria-hidden="true" />
              {ad.contact_text}
            </span>
            <Link
              href="/distribution#advertise"
              className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase text-white"
              style={{ backgroundColor: "var(--forest)" }}
            >
              Advertise
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </aside>
    );
  }

  const slotAds = ads.filter((a) => (a.slot || "classifieds") === variant);
  if (slotAds.length === 0) return null;

  // Section 1: Slim Leaderboard Banner Ad
  if (variant === "leaderboard") {
    const ad = slotAds[0];
    return (
      <section
        aria-label="Featured Local Sponsor Banner"
        className="bg-forest-banner rounded-xl border-2 px-4 py-4 shadow-md sm:px-6"
        style={{
          borderColor: "var(--gold-bright)",
          color: "#fffdf8",
        }}
      >
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div className="flex items-start gap-3">
            {ad.image_url && (
              <img
                src={ad.image_url}
                alt={ad.business_name}
                className="hidden h-16 w-24 shrink-0 border border-[#e5b85c]/50 object-cover sm:block"
              />
            )}
            <div className="space-y-1">
              <div className="font-sans-ui flex flex-wrap items-center gap-2 text-[10px] font-bold tracking-widest uppercase">
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5"
                  style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
                >
                  <Sparkles className="h-3 w-3" />
                  {ad.badge}
                </span>
                <span className="text-[#e8d4a2]">
                  {ad.business_name} • {ad.district}
                </span>
              </div>
              <h3 className="font-display text-lg font-black text-[#faf3e6] sm:text-xl">
                {ad.headline}
              </h3>
              <p className="font-sans-ui text-xs text-[#dec9a8]">{ad.description}</p>
            </div>
          </div>

          <div className="font-sans-ui flex shrink-0 flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-bold"
              style={{ borderColor: "#e5b85c", color: "#e5b85c" }}
            >
              <Phone className="h-3.5 w-3.5" />
              {ad.contact_text}
            </span>
            <Link
              href="/distribution#advertise"
              className="inline-flex items-center gap-1 px-3 py-2 text-[11px] font-bold uppercase"
              style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
            >
              Advertise
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  // Section 3: Lower 2-Column Partner Showcase Ads
  if (variant === "showcase") {
    return (
      <section
        aria-label="Regional Business Partners"
        className="border-2 p-5 sm:p-6"
        style={{
          backgroundColor: "var(--cream)",
          borderColor: "var(--border-dark)",
        }}
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-2.5" style={{ borderColor: "var(--border)" }}>
          <span
            className="font-sans-ui inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold tracking-widest uppercase text-white"
            style={{ backgroundColor: "var(--red)" }}
          >
            <Megaphone className="h-3.5 w-3.5" />
            Regional Business Partners &amp; Services
          </span>
          <Link
            href="/distribution#advertise"
            className="font-sans-ui text-xs font-bold uppercase underline"
            style={{ color: "var(--ink)" }}
          >
            Book Partner Slot →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {slotAds.map((ad) => (
            <div
              key={ad.id}
              className="flex flex-col justify-between border-l-4 p-5"
              style={{
                backgroundColor: "var(--paper)",
                borderColor: "var(--gold)",
                borderTop: "1px solid var(--border)",
                borderRight: "1px solid var(--border)",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                {ad.image_url && (
                  <div className="mb-3 aspect-[16/9] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                    <img src={ad.image_url} alt={ad.business_name} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="font-sans-ui flex items-center justify-between gap-2 text-[11px] font-bold tracking-wider uppercase">
                  <span style={{ color: "var(--red)" }}>{ad.district}</span>
                  <span
                    className="px-2 py-0.5 text-[10px]"
                    style={{ backgroundColor: "var(--ink)", color: "#e5b85c" }}
                  >
                    {ad.badge}
                  </span>
                </div>
                <p className="font-sans-ui mt-2 text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                  {ad.business_name} • {ad.category}
                </p>
                <h3 className="font-display mt-1 text-xl leading-snug font-black" style={{ color: "var(--ink)" }}>
                  {ad.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--ink-light)" }}>
                  {ad.description}
                </p>
              </div>

              <div
                className="font-sans-ui mt-4 flex items-center justify-between border-t pt-3 text-xs font-bold"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
              >
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" style={{ color: "var(--red)" }} />
                  {ad.contact_text}
                </span>
                <span className="text-[10px] uppercase" style={{ color: "var(--muted)" }}>
                  Sponsored Notice
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Section 2 (Default): Mid-Page 3-Column Local Hill Classifieds Grid
  return (
    <section
      id="local-ads"
      aria-label="Local Business & Community Ads"
      className="scroll-mt-28 border-y-2 py-6"
      style={{
        backgroundColor: "var(--paper-dark)",
        borderColor: "var(--border-dark)",
      }}
    >
      <div className="px-4 sm:px-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span
            className="font-sans-ui inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold tracking-widest uppercase"
            style={{ backgroundColor: "var(--ink)", color: "#e5b85c" }}
          >
            <Megaphone className="h-3.5 w-3.5" />
            Local Hill Classifieds &amp; Ads
          </span>
          <Link
            href="/distribution#advertise"
            className="font-sans-ui text-xs font-bold uppercase underline"
            style={{ color: "var(--red)" }}
          >
            Advertise Locally →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {slotAds.map((ad) => (
            <div
              key={ad.id}
              className="flex flex-col justify-between border-2 border-dashed p-4"
              style={{
                backgroundColor: "var(--cream)",
                borderColor: "var(--border-dark)",
              }}
            >
              <div>
                {ad.image_url && (
                  <div className="mb-2.5 aspect-[16/9] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                    <img src={ad.image_url} alt={ad.business_name} loading="lazy" className="h-full w-full object-cover" />
                  </div>
                )}
                <div className="font-sans-ui flex items-center justify-between gap-2 text-[10px] font-bold tracking-widest uppercase">
                  <span style={{ color: "var(--red)" }}>{ad.district}</span>
                  <span
                    className="px-2 py-0.5"
                    style={{ backgroundColor: "var(--gold-pale)", color: "#1b1209" }}
                  >
                    {ad.badge}
                  </span>
                </div>

                <p className="font-sans-ui mt-2 text-[11px] font-bold uppercase" style={{ color: "var(--muted)" }}>
                  {ad.business_name} • {ad.category}
                </p>
                <h3 className="font-display mt-1 text-lg leading-snug font-black" style={{ color: "var(--ink)" }}>
                  {ad.headline}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                  {ad.description}
                </p>
              </div>

              <div
                className="font-sans-ui mt-3 flex items-center gap-1.5 border-t pt-2.5 text-xs font-bold"
                style={{ borderColor: "var(--border)", color: "var(--ink)" }}
              >
                <Phone className="h-3.5 w-3.5 shrink-0" style={{ color: "var(--red)" }} />
                <span>{ad.contact_text}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
