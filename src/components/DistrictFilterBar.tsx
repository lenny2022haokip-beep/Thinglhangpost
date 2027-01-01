"use client";

import React from "react";
import { MapPin } from "lucide-react";
import { DISTRICTS } from "@/data/i18n";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import type { DistrictSlug } from "@/types/news";

interface DistrictFilterBarProps {
  activeDistrict: DistrictSlug;
  onSelectDistrict: (district: DistrictSlug) => void;
  counts: Record<string, number>;
}

export function DistrictFilterBar({
  activeDistrict,
  onSelectDistrict,
  counts,
}: DistrictFilterBarProps) {
  const { lang } = useNewsPreferences();

  return (
    <div
      role="region"
      aria-label="Filter dispatches by district"
      className="sticky top-11 z-30 border-b py-1.5"
      style={{ backgroundColor: "var(--paper-dark)", borderColor: "var(--border-dark)" }}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex snap-x snap-mandatory items-center gap-1.5 overflow-x-auto no-scrollbar">
          <span
            className="font-sans-ui hidden shrink-0 items-center gap-1 pr-1.5 text-[11px] font-bold tracking-widest uppercase sm:inline-flex"
            style={{ color: "var(--muted)" }}
          >
            <MapPin className="h-3.5 w-3.5" style={{ color: "var(--red)" }} aria-hidden="true" />
            Districts
          </span>

          {DISTRICTS.map((d) => {
            const isActive = activeDistrict === d.slug;
            const count = d.slug === "all" ? counts.all || 0 : counts[d.slug] || 0;
            return (
              <button
                key={d.slug}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectDistrict(d.slug)}
                className="font-sans-ui flex min-h-[30px] shrink-0 snap-start items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase transition-colors cursor-pointer"
                style={{
                  backgroundColor: isActive ? d.accent : "transparent",
                  color: isActive ? (d.slug === "jiribam" ? "#1b1209" : "#faf3e6") : "var(--ink)",
                }}
              >
                <span>{lang === "en" ? d.labelEn : d.labelKuki}</span>
                <span className="text-[10px] tabular-nums opacity-75">({count})</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
