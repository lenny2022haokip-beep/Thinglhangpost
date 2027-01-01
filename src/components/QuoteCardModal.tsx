"use client";

import React, { useEffect, useRef } from "react";
import { Download, Share2, X } from "lucide-react";
import type { Article } from "@/types/news";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { pickLang } from "@/data/seed";

interface QuoteCardModalProps {
  article: Article | null;
  onClose: () => void;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(" ");
  let line = "";
  let currentY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + " ";
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currentY);
      line = words[i] + " ";
      currentY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currentY);
  return currentY + lineHeight;
}

export function QuoteCardModal({ article, onClose }: QuoteCardModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { lang } = useNewsPreferences();

  useEffect(() => {
    if (!article || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    // Warm broadsheet paper background
    ctx.fillStyle = "#f5f0e8";
    ctx.fillRect(0, 0, W, H);

    // Outer double border
    ctx.strokeStyle = "#1a1208";
    ctx.lineWidth = 10;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 4;
    ctx.strokeRect(52, 52, W - 104, H - 104);

    // Top crimson accent bar
    ctx.fillStyle = "#8b1a1a";
    ctx.fillRect(52, 52, W - 104, 18);

    // Masthead header
    ctx.fillStyle = "#1a1208";
    ctx.font = "900 44px Georgia, serif";
    ctx.fillText("THINGLHANG POST", 92, 145);

    ctx.fillStyle = "#b8860b";
    ctx.font = "600 22px sans-serif";
    ctx.fillText("FROM THE HILLS, FOR THE HILLS", 92, 182);

    // District & CSO badge
    const badgeText = `${article.district.toUpperCase()}${article.cso_tag ? ` • ${article.cso_tag}` : ""}`;
    ctx.fillStyle = "#8b1a1a";
    ctx.fillRect(92, 224, Math.min(520, badgeText.length * 17 + 44), 46);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 22px sans-serif";
    ctx.fillText(badgeText, 114, 255);

    // Quote text
    const quoteText =
      article.quote_highlight ||
      pickLang(lang, article.excerpt_en, article.excerpt_kuki);

    ctx.fillStyle = "#b8860b";
    ctx.font = "900 110px Georgia, serif";
    ctx.fillText("“", 84, 370);

    ctx.fillStyle = "#1a1208";
    ctx.font = "italic 42px Georgia, serif";
    const nextY = wrapText(ctx, quoteText, 92, 415, W - 184, 58);

    // Divider
    ctx.strokeStyle = "#c8b89a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(92, Math.max(nextY + 30, 760));
    ctx.lineTo(W - 92, Math.max(nextY + 30, 760));
    ctx.stroke();

    // Headline reference
    const title = pickLang(lang, article.title_en, article.title_kuki);
    ctx.fillStyle = "#3d2f1a";
    ctx.font = "700 28px Georgia, serif";
    wrapText(ctx, title, 92, Math.max(nextY + 80, 815), W - 184, 38);

    // Footer
    ctx.fillStyle = "#7a6a58";
    ctx.font = "600 20px sans-serif";
    ctx.fillText(
      `thinglhangpost.com  •  ${new Date(article.published_at).toLocaleDateString("en-IN")}`,
      92,
      H - 88
    );
  }, [article, lang]);

  useEffect(() => {
    if (!article) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [article, onClose]);

  if (!article) return null;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const link = document.createElement("a");
    link.download = `thinglhang-post-${article.slug}.png`;
    link.href = canvasRef.current.toDataURL("image/png");
    link.click();
  };

  const handleWhatsAppShare = () => {
    const title = pickLang(lang, article.title_en, article.title_kuki);
    const quote = article.quote_highlight || pickLang(lang, article.excerpt_en, article.excerpt_kuki);
    const text = encodeURIComponent(`*Thinglhang Post*\n"${quote}"\n\n— ${title}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-3 sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quote-card-modal-title"
        className="overscroll-contain relative max-h-[92dvh] w-full max-w-lg overflow-y-auto border-t-4 p-4 sm:p-5"
        style={{ backgroundColor: "var(--cream)", borderColor: "var(--gold)" }}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 p-1.5 cursor-pointer"
          style={{ color: "var(--muted)" }}
          aria-label="Close quote card"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <h3 id="quote-card-modal-title" className="font-display pr-8 text-xl font-bold" style={{ color: "var(--ink)" }}>
          WhatsApp &amp; Social Quote Card
        </h3>
        <p className="font-sans-ui mb-4 text-xs" style={{ color: "var(--muted)" }}>
          Download as a crisp PNG for WhatsApp status / forwards, or share text directly.
        </p>

        <div className="overflow-hidden border" style={{ borderColor: "var(--border)" }}>
          <canvas ref={canvasRef} className="h-auto w-full block" />
        </div>

        <div className="font-sans-ui mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wider uppercase text-white cursor-pointer"
            style={{ backgroundColor: "var(--ink)" }}
          >
            <Download className="h-4 w-4" />
            Download PNG
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold tracking-wider uppercase text-white cursor-pointer"
            style={{ backgroundColor: "#1b7a3d" }}
          >
            <Share2 className="h-4 w-4" />
            Share on WhatsApp
          </button>
        </div>
      </div>
    </div>
  );
}

