"use client";

import React, { useEffect, useRef, useState } from "react";
import { Headphones, Pause, Play, Square, Volume2 } from "lucide-react";
import type { AudioBriefing } from "@/types/news";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { UI_COPY } from "@/data/i18n";
import { pickLang } from "@/data/seed";

interface AudioBriefingPlayerProps {
  briefing: AudioBriefing;
}

export function AudioBriefingPlayer({ briefing }: AudioBriefingPlayerProps) {
  const { lang } = useNewsPreferences();
  const t = UI_COPY[lang];
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const audioUrl = lang === "kuki" ? briefing.audio_url_kuki : briefing.audio_url_en;
  const title = pickLang(lang, briefing.title_en, briefing.title_kuki);
  const summary = pickLang(lang, briefing.summary_en, briefing.summary_kuki);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
    setProgress(0);
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, [lang]);

  const togglePlay = () => {
    if (isPlaying) {
      if (audioRef.current) audioRef.current.pause();
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) clearInterval(timerRef.current);
      setIsPlaying(false);
      return;
    }

    if (audioUrl && audioRef.current) {
      audioRef.current.play();
      setIsPlaying(true);
      return;
    }

    // Built-in spoken briefing fallback via Web Speech API
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(`${title}. ${summary}`);
      utterance.rate = 0.96;
      utterance.onend = () => {
        setIsPlaying(false);
        setProgress(100);
        if (timerRef.current) clearInterval(timerRef.current);
      };
      utterance.onerror = () => {
        setIsPlaying(false);
        setProgress(0);
        if (timerRef.current) clearInterval(timerRef.current);
      };
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
      setProgress(5);
      timerRef.current = setInterval(() => {
        setProgress((prev) => (prev >= 95 ? 95 : prev + 3));
      }, 1000);
    }
  };

  const mins = Math.floor(briefing.duration_seconds / 60);
  const secs = String(briefing.duration_seconds % 60).padStart(2, "0");

  return (
    <section
      aria-label="Daily audio briefing"
      className="bg-forest-banner rounded-xl border border-[#2d6245] px-4 py-4 text-[#f7f3ea] shadow-md md:px-6"
    >
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          onTimeUpdate={() => {
            if (!audioRef.current || !audioRef.current.duration) return;
            setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100);
          }}
          onEnded={() => {
            setIsPlaying(false);
            setProgress(0);
          }}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg transition-transform hover:scale-105 cursor-pointer"
            style={{ backgroundColor: "var(--gold-bright)", color: "#14221a" }}
            aria-label={isPlaying ? "Pause audio briefing" : "Play audio briefing"}
          >
            {isPlaying ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5 ml-0.5" aria-hidden="true" />}
          </button>

          <div className="min-w-0">
            <div className="font-sans-ui flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
              <span className="inline-flex items-center gap-1 text-[#f2be42]">
                <Headphones className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {t.audioBriefing}
              </span>
              <span className="tabular-nums text-[#cde0d4]">• {mins}:{secs}</span>
              <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] text-[#fffdf8]">
                {lang === "kuki" ? "Thadou-Kuki" : "English"}
              </span>
            </div>
            <h3 className="font-display mt-0.5 text-base font-bold text-[#fffdf8] sm:text-lg">
              {title}
            </h3>
            <p className="font-sans-ui mt-0.5 text-xs text-[#cde0d4]">
              {summary}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:w-48">
          <div
            className="h-2 flex-1 overflow-hidden rounded-full bg-white/15"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full transition-[width] duration-300 ease-out"
              style={{ width: `${progress}%`, backgroundColor: "var(--gold-bright)" }}
            />
          </div>
          {isPlaying ? (
            <button
              type="button"
              onClick={stopPlayback}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-[#f2be42] cursor-pointer"
              aria-label="Stop audio briefing"
            >
              <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            </button>
          ) : (
            <Volume2 className="h-4 w-4 shrink-0 text-[#cde0d4]" aria-hidden="true" />
          )}
        </div>
      </div>
    </section>
  );
}

