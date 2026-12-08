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
      className="border px-4 py-3 md:px-6"
      style={{
        backgroundColor: "var(--cream)",
        borderColor: "var(--gold)",
        borderLeftWidth: "4px",
      }}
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
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={togglePlay}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-transform hover:scale-105 cursor-pointer"
            style={{ backgroundColor: "var(--red)", color: "#ffffff" }}
            aria-label={isPlaying ? "Pause audio briefing" : "Play audio briefing"}
          >
            {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5 ml-0.5" />}
          </button>

          <div>
            <div className="font-sans-ui flex flex-wrap items-center gap-2 text-[11px] font-bold tracking-widest uppercase">
              <span className="inline-flex items-center gap-1" style={{ color: "var(--red)" }}>
                <Headphones className="h-3.5 w-3.5" />
                {t.audioBriefing}
              </span>
              <span style={{ color: "var(--muted)" }}>• {mins}:{secs}</span>
              <span
                className="px-1.5 py-0.5 text-[10px]"
                style={{ backgroundColor: "var(--gold-pale)", color: "var(--ink)" }}
              >
                {lang === "kuki" ? "Thadou-Kuki" : "English"}
              </span>
            </div>
            <h3 className="font-display mt-0.5 text-base font-bold" style={{ color: "var(--ink)" }}>
              {title}
            </h3>
            <p className="font-sans-ui mt-0.5 text-xs" style={{ color: "var(--muted)" }}>
              {summary}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:w-44 shrink-0">
          <div
            className="h-1.5 flex-1 overflow-hidden rounded-full"
            style={{ backgroundColor: "var(--paper-dark)" }}
          >
            <div
              className="h-full transition-all duration-300"
              style={{ width: `${progress}%`, backgroundColor: "var(--gold)" }}
            />
          </div>
          {isPlaying ? (
            <button
              type="button"
              onClick={stopPlayback}
              className="p-1.5 cursor-pointer"
              style={{ color: "var(--red)" }}
              title="Stop"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
            </button>
          ) : (
            <Volume2 className="h-4 w-4 shrink-0" style={{ color: "var(--muted)" }} />
          )}
        </div>
      </div>
    </section>
  );
}

