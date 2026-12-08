"use client";

import React, { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

interface AdminImageFieldProps {
  label?: string;
  folder?: string;
  imageUrl: string;
  onChangeImageUrl: (url: string) => void;
  showCaptionCredit?: boolean;
  caption?: string;
  credit?: string;
  onChangeCaption?: (val: string) => void;
  onChangeCredit?: (val: string) => void;
  onStatus?: (msg: string) => void;
}

const SAMPLE_GALLERY = [
  { label: "Hills Town", url: "/images/hills-lead.jpg" },
  { label: "Relief Convoy", url: "/images/relief-convoy.jpg" },
  { label: "Solar Farm", url: "/images/solar-farm.jpg" },
  { label: "Sahei Cover", url: "/images/sahei-cover.jpg" },
];

export function AdminImageField({
  label = "Section Image (Optional)",
  folder = "articles",
  imageUrl,
  onChangeImageUrl,
  showCaptionCredit = false,
  caption = "",
  credit = "",
  onChangeCaption,
  onChangeCredit,
  onStatus,
}: AdminImageFieldProps) {
  const [uploading, setUploading] = useState(false);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const supabase = getSupabaseClient();
    if (!supabase) {
      // Persist cleanly in localStorage preview using FileReader DataURL
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          onChangeImageUrl(reader.result);
          onStatus?.("Image attached for live preview!");
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop() || "jpg";
    const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
    const { error } = await supabase.storage
      .from("news-images")
      .upload(filePath, file, { upsert: false });

    if (error) {
      onStatus?.(`Upload error: ${error.message}`);
      setUploading(false);
      return;
    }

    const { data } = supabase.storage.from("news-images").getPublicUrl(filePath);
    onChangeImageUrl(data.publicUrl);
    setUploading(false);
    onStatus?.("Image uploaded to Supabase Storage!");
  };

  return (
    <div
      className="font-sans-ui space-y-2.5 border p-3.5"
      style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase"
          style={{ color: "var(--ink)" }}
        >
          <ImagePlus className="h-4 w-4" style={{ color: "var(--red)" }} />
          {label}
        </span>

        <div className="flex flex-wrap items-center gap-1.5">
          {SAMPLE_GALLERY.map((sample) => (
            <button
              key={sample.url}
              type="button"
              onClick={() => onChangeImageUrl(sample.url)}
              className="border px-2 py-0.5 text-[10px] font-bold uppercase cursor-pointer hover:opacity-80"
              style={{
                borderColor: "var(--border-dark)",
                backgroundColor: imageUrl === sample.url ? "var(--gold-pale)" : "var(--cream)",
                color: "var(--ink)",
              }}
            >
              {sample.label}
            </button>
          ))}

          <label
            className="cursor-pointer border px-2.5 py-1 text-[11px] font-bold uppercase"
            style={{
              borderColor: "var(--red)",
              backgroundColor: "var(--red)",
              color: "#ffffff",
            }}
          >
            {uploading ? "Uploading..." : "Upload File"}
            <input type="file" accept="image/*" onChange={handleUpload} className="hidden" />
          </label>
        </div>
      </div>

      <input
        type="text"
        value={imageUrl}
        onChange={(e) => onChangeImageUrl(e.target.value)}
        placeholder="Or paste image URL (e.g. /images/hills-lead.jpg or https://...)"
        className="w-full border bg-transparent px-3 py-1.5 text-xs outline-none"
        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
      />

      {showCaptionCredit && (
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            value={caption}
            onChange={(e) => onChangeCaption?.(e.target.value)}
            placeholder="Photo caption"
            className="w-full border bg-transparent px-3 py-1.5 text-xs outline-none"
            style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
          />
          <input
            type="text"
            value={credit}
            onChange={(e) => onChangeCredit?.(e.target.value)}
            placeholder="Photo credit"
            className="w-full border bg-transparent px-3 py-1.5 text-xs outline-none"
            style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
          />
        </div>
      )}

      {imageUrl && (
        <div className="relative w-44 border p-1" style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)" }}>
          <img src={imageUrl} alt="Selected preview" className="aspect-video w-full object-cover" />
          <button
            type="button"
            onClick={() => onChangeImageUrl("")}
            className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#8b1e1e] text-white cursor-pointer"
            title="Clear image"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
