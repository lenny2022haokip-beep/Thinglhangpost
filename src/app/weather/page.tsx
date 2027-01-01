"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CloudRain,
  CloudSun,
  Compass,
  Droplets,
  Sprout,
  Thermometer,
  Wind,
} from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { LocalAdsSection } from "@/components/LocalAdsSection";
import { SEED_LOCAL_ADS, SEED_WEATHER } from "@/data/seed";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import { getSupabaseClient } from "@/lib/supabase";
import type { DistrictWeather, WeatherAdvisory } from "@/types/news";

function weatherCodeToLabel(code: number): string {
  if (code === 0) return "Clear Sky";
  if (code <= 3) return "Partly Cloudy";
  if (code <= 48) return "Morning Fog / Mist";
  if (code <= 67) return "Light Hill Rain";
  return "Mountain Showers";
}

export default function WeatherChannelPage() {
  const [districts, setDistricts] = useState<DistrictWeather[]>(SEED_WEATHER);
  const [selectedSlug, setSelectedSlug] = useState<DistrictWeather["slug"]>("churachandpur");
  const [isLive, setIsLive] = useState(false);
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    let active = true;
    const cms = readLocalCms();
    setLocalCms(cms);
    const deletedWx = new Set(cms.deletedIds?.weatherAdvisories || []);
    const localAdvisories = cms.weatherAdvisories.filter((a) => !deletedWx.has(a.id));

    const applyAdvisories = (list: DistrictWeather[], advisories: WeatherAdvisory[]) =>
      list.map((d) => {
        if (deletedWx.has(`wx-${d.slug}`)) {
          return {
            ...d,
            highway_advisory: "No active highway advisory posted.",
            farm_tip: "Standard seasonal hill farming schedule.",
          };
        }
        const match = advisories.find(
          (a) => a.district_slug === d.slug && !deletedWx.has(a.id)
        );
        if (!match) return d;
        return {
          ...d,
          condition: match.condition || d.condition,
          temp_c: match.temp_c ?? d.temp_c,
          highway_advisory: match.highway_advisory || d.highway_advisory,
          farm_tip: match.farm_tip || d.farm_tip,
          image_url: match.image_url ?? d.image_url,
        };
      });

    if (localAdvisories.length > 0) {
      setDistricts((prev) => applyAdvisories(prev, localAdvisories));
    }

    const supabase = getSupabaseClient();
    const fetchEditorAdvisories = async (): Promise<WeatherAdvisory[]> => {
      if (!supabase) return localAdvisories;
      try {
        const { data } = await supabase
          .from("weather_advisories")
          .select("*")
          .order("updated_at", { ascending: false });
        return (data as WeatherAdvisory[]) || localAdvisories;
      } catch {
        return localAdvisories;
      }
    };

    Promise.all([
      fetchEditorAdvisories(),
      Promise.all(
        SEED_WEATHER.map(async (d) => {
          try {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${d.lat}&longitude=${d.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=Asia%2FKolkata&forecast_days=5`;
            const res = await fetch(url);
            if (!res.ok) return d;
            const json = await res.json();
            if (!json.current || !json.daily) return d;

            const updatedForecast = (json.daily.time as string[]).map((dateStr, idx) => ({
              day: new Date(dateStr).toLocaleDateString("en-IN", { weekday: "short" }),
              high: Math.round(json.daily.temperature_2m_max[idx]),
              low: Math.round(json.daily.temperature_2m_min[idx]),
              condition: weatherCodeToLabel(json.daily.weather_code[idx]),
            }));

            return {
              ...d,
              temp_c: Math.round(json.current.temperature_2m),
              feels_like_c: Math.round(json.current.apparent_temperature),
              humidity: Math.round(json.current.relative_humidity_2m),
              wind_kmh: Math.round(json.current.wind_speed_10m),
              rain_chance: Math.round(
                json.daily.precipitation_probability_max?.[0] ?? d.rain_chance
              ),
              condition: weatherCodeToLabel(json.current.weather_code),
              forecast: updatedForecast,
            };
          } catch {
            return d;
          }
        })
      ),
    ]).then(([advisories, weatherList]) => {
      if (!active) return;
      setDistricts(applyAdvisories(weatherList, advisories));
      setIsLive(true);
    });

    return () => {
      active = false;
    };
  }, []);

  const current = districts.find((d) => d.slug === selectedSlug) || districts[0];

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main id="main-content" className="mx-auto max-w-6xl space-y-7 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Front Page
          </Link>

          <span
            className="font-sans-ui px-3 py-1 text-xs font-bold uppercase"
            style={{ backgroundColor: "var(--gold-pale)", color: "#1b1209" }}
          >
            {isLive ? "Live Satellite Telemetry (Open-Meteo)" : "Regional Hill Weather Bulletin"}
          </span>
        </div>

        {/* Weather Channel Banner + 4-District Switcher */}
        <section
          className="border-2 p-1.5 shadow-md"
          style={{ backgroundColor: "#21150b", borderColor: "var(--gold)" }}
        >
          <div className="border p-6 sm:p-8" style={{ borderColor: "rgba(229,184,92,0.4)" }}>
            <span
              className="font-sans-ui inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
              style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
            >
              <CloudSun className="h-3.5 w-3.5" />
              Thinglhang Weather Channel
            </span>
            <h1 className="font-display mt-3 text-3xl font-black text-[#faf3e6] sm:text-4xl">
              Hills Weather, Highway Fog &amp; Farm Forecast
            </h1>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {districts.map((d) => {
                const active = d.slug === selectedSlug;
                return (
                  <button
                    key={d.slug}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSlug(d.slug)}
                    className="border p-4 text-left transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "#332112" : "rgba(255,255,255,0.04)",
                      borderColor: active ? "#e5b85c" : "rgba(229,184,92,0.28)",
                    }}
                  >
                    <p className="font-sans-ui text-[11px] font-bold tracking-wider text-[#e5b85c] uppercase">
                      {d.name}
                    </p>
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-display text-3xl font-black text-[#faf3e6]">
                        {d.temp_c}°C
                      </span>
                      <span className="font-sans-ui text-xs text-[#dec9a8]">{d.condition}</span>
                    </div>
                    <p className="font-sans-ui mt-2 text-[11px] text-[#bfa682]">
                      Humidity {d.humidity}% • Wind {d.wind_kmh} km/h
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Detailed District Weather Card + 5-Day Forecast */}
        <section
          className="grid grid-cols-1 border border-t-4 lg:grid-cols-12"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border-dark)",
            borderTopColor: "var(--red)",
          }}
        >
          <div className="border-b p-6 lg:col-span-5 lg:border-r lg:border-b-0" style={{ borderColor: "var(--border)" }}>
            <span className="font-sans-ui text-xs font-bold tracking-widest uppercase" style={{ color: "var(--red)" }}>
              Selected District Station
            </span>
            <h2 className="font-display mt-1 text-3xl font-black" style={{ color: "var(--ink)" }}>
              {current.name}
            </h2>
            {current.image_url && (
              <div className="mt-3 aspect-[16/9] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                <img
                  src={current.image_url}
                  alt={current.name}
                  className="h-full w-full object-cover"
                />
              </div>
            )}
            <div className="mt-4 flex items-center gap-4">
              <span className="font-display text-5xl font-black" style={{ color: "var(--ink)" }}>
                {current.temp_c}°C
              </span>
              <div className="font-sans-ui text-xs" style={{ color: "var(--ink-light)" }}>
                <p className="font-bold uppercase">{current.condition}</p>
                <p>Feels like {current.feels_like_c}°C</p>
              </div>
            </div>

            <div className="font-sans-ui mt-6 grid grid-cols-3 gap-3 border-t pt-4 text-xs" style={{ borderColor: "var(--border)" }}>
              <div>
                <p className="flex items-center gap-1 font-bold uppercase" style={{ color: "var(--muted)" }}>
                  <Droplets className="h-3.5 w-3.5" /> Humidity
                </p>
                <p className="mt-1 text-base font-bold">{current.humidity}%</p>
              </div>
              <div>
                <p className="flex items-center gap-1 font-bold uppercase" style={{ color: "var(--muted)" }}>
                  <Wind className="h-3.5 w-3.5" /> Wind
                </p>
                <p className="mt-1 text-base font-bold">{current.wind_kmh} km/h</p>
              </div>
              <div>
                <p className="flex items-center gap-1 font-bold uppercase" style={{ color: "var(--muted)" }}>
                  <CloudRain className="h-3.5 w-3.5" /> Rain
                </p>
                <p className="mt-1 text-base font-bold">{current.rain_chance}%</p>
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="border p-3.5" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
                <p className="font-sans-ui flex items-center gap-1.5 text-[11px] font-bold uppercase" style={{ color: "var(--red)" }}>
                  <Compass className="h-3.5 w-3.5" /> Highway &amp; Visibility Advisory
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink)" }}>
                  {current.highway_advisory}
                </p>
              </div>

              <div className="border p-3.5" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
                <p className="font-sans-ui flex items-center gap-1.5 text-[11px] font-bold uppercase" style={{ color: "var(--ink)" }}>
                  <Sprout className="h-3.5 w-3.5" style={{ color: "var(--red)" }} /> Hill Farmer &amp; Solar Tip
                </p>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink)" }}>
                  {current.farm_tip}
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 lg:col-span-7">
            <h3 className="font-display flex items-center gap-2 text-2xl font-black" style={{ color: "var(--ink)" }}>
              <Thermometer className="h-5 w-5" style={{ color: "var(--red)" }} />
              5-Day Regional Outlook
            </h3>
            <div className="mt-4 divide-y border" style={{ borderColor: "var(--border)" }}>
              {current.forecast.map((f, i) => (
                <div
                  key={`${f.day}-${i}`}
                  className="font-sans-ui flex items-center justify-between px-4 py-3.5 text-sm"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span className="w-16 font-bold uppercase" style={{ color: "var(--ink)" }}>
                    {f.day}
                  </span>
                  <span className="flex-1 text-xs font-medium sm:text-sm" style={{ color: "var(--ink-light)" }}>
                    {f.condition}
                  </span>
                  <span className="font-bold" style={{ color: "var(--red)" }}>
                    {f.high}° / <span style={{ color: "var(--muted)" }}>{f.low}°C</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Ad Section inside Weather Channel */}
        <LocalAdsSection ads={mergeCmsList("localAds", SEED_LOCAL_ADS, localCms)} variant="showcase" />
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
