"use client";

import React, { useEffect, useState } from "react";
import {
  Check,
  Code2,
  FileText,
  MessageSquare,
  Send,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { parseWhatsAppChatExport, parseWhatsAppMessage } from "@/lib/whatsappParser";
import type { WhatsAppInboxItem, WhatsAppTargetSection } from "@/types/news";
import { AdminImageField } from "@/components/AdminImageField";

interface WhatsAppIntakeTabProps {
  onPublishFromWhatsApp: (item: WhatsAppInboxItem) => Promise<void>;
}

const SECTION_LABELS: Record<WhatsAppTargetSection, string> = {
  news: "Newsroom (Front Page)",
  sports: "Hills Sports Desk",
  jobs: "Local Jobs Board",
  schemes: "Govt Schemes & Portals",
  weather: "Weather Advisory",
  sahei: "Sahei Magazine",
  ads: "Local Ads",
};

export function WhatsAppIntakeTab({ onPublishFromWhatsApp }: WhatsAppIntakeTabProps) {
  const [inbox, setInbox] = useState<WhatsAppInboxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [pasteText, setPasteText] = useState("");
  const [pasteMediaUrl, setPasteMediaUrl] = useState("");
  const [senderInput, setSenderInput] = useState("Lamka Desk Reporter");
  const [overrideSection, setOverrideSection] = useState<WhatsAppTargetSection | "auto">("auto");
  const [showSetup, setShowSetup] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadInbox = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/whatsapp/ingest");
      const json = await res.json();
      if (Array.isArray(json.items)) setInbox(json.items);
    } catch {
      // ignore
    }
    setLoading(false);
  };

  useEffect(() => {
    loadInbox();
  }, []);

  const handleIngestPaste = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pasteText.trim()) return;
    const parsed = parseWhatsAppMessage(pasteText, senderInput.trim() || "WhatsApp Reporter");
    const target_section =
      overrideSection === "auto" ? parsed.target_section : overrideSection;

    const res = await fetch("/api/whatsapp/ingest", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: parsed.sender_name,
        message: pasteText,
        target_section,
        mediaUrl: pasteMediaUrl.trim() || null,
      }),
    });

    if (res.ok) {
      const json = await res.json();
      if (json.item) {
        setInbox((prev) => [json.item, ...prev]);
      }
      setPasteText("");
      setPasteMediaUrl("");
      setFeedback(`Parsed into "${SECTION_LABELS[target_section]}" queue!`);
    }
  };

  const handleUploadChatExport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsedItems = parseWhatsAppChatExport(text);
    if (parsedItems.length === 0) {
      setFeedback("No valid reporter messages found in that WhatsApp export.");
      return;
    }

    for (const item of parsedItems.slice(0, 15)) {
      await fetch("/api/whatsapp/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: item.sender_name,
          message: item.raw_message,
          target_section: item.target_section,
          district: item.district,
        }),
      });
    }
    await loadInbox();
    setFeedback(`Imported ${Math.min(15, parsedItems.length)} WhatsApp messages into intake queue.`);
  };

  const handleStatusChange = async (id: string, status: WhatsAppInboxItem["status"]) => {
    setInbox((prev) => prev.map((it) => (it.id === id ? { ...it, status } : it)));
    await fetch("/api/whatsapp/ingest", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
  };

  const handleSectionChange = (id: string, sec: WhatsAppTargetSection) => {
    setInbox((prev) =>
      prev.map((it) => (it.id === id ? { ...it, target_section: sec } : it))
    );
    void fetch("/api/whatsapp/ingest", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, target_section: sec }),
    });
  };

  const handleItemMediaChange = (id: string, media_url: string) => {
    const cleanUrl = media_url.trim() || null;
    setInbox((prev) =>
      prev.map((it) => (it.id === id ? { ...it, media_url: cleanUrl } : it))
    );
    void fetch("/api/whatsapp/ingest", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, media_url: cleanUrl }),
    });
  };

  const pendingItems = inbox.filter((i) => i.status === "pending");

  return (
    <div className="mt-6 space-y-6">
      {/* Top Action & Setup Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border p-4"
        style={{ backgroundColor: "var(--paper)", borderColor: "var(--gold)" }}
      >
        <div>
          <p className="font-sans-ui inline-flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: "var(--red)" }}>
            <MessageSquare className="h-4 w-4" />
            WhatsApp Group Newsroom Pipeline
          </p>
          <p className="font-sans-ui mt-0.5 text-xs" style={{ color: "var(--ink-light)" }}>
            Collect reporter messages from your WhatsApp group automatically via webhook or paste/import
            chat exports to publish directly into any site section.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowSetup((s) => !s)}
          className="font-sans-ui inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
          style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
        >
          <Code2 className="h-3.5 w-3.5" />
          {showSetup ? "Hide Bot Webhook Guide" : "WhatsApp Group Bot Setup"}
        </button>
      </div>

      {showSetup && (
        <div
          className="font-sans-ui space-y-3 border p-4 text-xs"
          style={{ backgroundColor: "#21150b", borderColor: "var(--gold)", color: "#faf3e6" }}
        >
          <p className="font-bold tracking-wider text-[#e5b85c] uppercase">
            Connect Your WhatsApp Reporters Group (Webhook API)
          </p>
          <p className="text-[#dec9a8]">
            Point any WhatsApp group bridge (Evolution API, Baileys, Twilio, Make.com, or Zapier)
            to send incoming group messages to:
          </p>
          <pre className="overflow-x-auto border border-[#e5b85c]/30 bg-[#140c06] p-3 text-[11px] text-[#e5b85c]">
{`POST /api/whatsapp/ingest
Headers: { "Content-Type": "application/json", "x-whatsapp-secret": "<WHATSAPP_WEBHOOK_SECRET>" }
Body:    { "sender": "Reporter Name", "groupName": "Thinglhang Reporters", "message": "#sports #churachandpur Headline\\nFull report..." }`}
          </pre>
          <p className="text-[#dec9a8]">
            <strong>Supported Hashtags:</strong> <code>#news</code>, <code>#breaking</code>,{" "}
            <code>#premium</code>, <code>#sports</code>, <code>#jobs</code>, <code>#schemes</code>,{" "}
            <code>#weather</code>, <code>#sahei</code>, <code>#ads</code> + district tags (
            <code>#churachandpur</code>, <code>#kangpokpi</code>, <code>#jiribam</code>,{" "}
            <code>#chandel</code>).
          </p>
        </div>
      )}

      {feedback && (
        <div
          className="font-sans-ui border px-4 py-2 text-xs font-bold"
          style={{ backgroundColor: "var(--gold-pale)", borderColor: "var(--gold)", color: "#1b1209" }}
        >
          {feedback}
        </div>
      )}

      {/* Paste Single WhatsApp Message or Upload .txt Group Export */}
      <form
        onSubmit={handleIngestPaste}
        className="font-sans-ui space-y-3 border p-4"
        style={{ backgroundColor: "var(--paper)", borderColor: "var(--border-dark)" }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: "var(--ink)" }}>
            <Sparkles className="h-4 w-4" style={{ color: "var(--red)" }} />
            Paste WhatsApp Message or Import Group Chat (.txt)
          </span>

          <label
            className="inline-flex cursor-pointer items-center gap-1.5 border px-3 py-1 text-[11px] font-bold uppercase"
            style={{ borderColor: "var(--ink)", color: "var(--ink)", backgroundColor: "var(--cream)" }}
          >
            <Upload className="h-3.5 w-3.5" />
            Import WhatsApp .txt Export
            <input
              type="file"
              accept=".txt,text/plain"
              onChange={handleUploadChatExport}
              className="hidden"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            value={senderInput}
            onChange={(e) => setSenderInput(e.target.value)}
            placeholder="Reporter / Sender Name"
            className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
            style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
          />
          <select
            value={overrideSection}
            onChange={(e) =>
              setOverrideSection(e.target.value as WhatsAppTargetSection | "auto")
            }
            className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
            style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
          >
            <option value="auto">Auto-detect Section from #hashtags</option>
            <option value="news">Route to: Newsroom</option>
            <option value="sports">Route to: Sports Desk</option>
            <option value="jobs">Route to: Local Jobs</option>
            <option value="schemes">Route to: Govt Schemes</option>
            <option value="weather">Route to: Weather Advisory</option>
            <option value="sahei">Route to: Sahei Magazine</option>
            <option value="ads">Route to: Local Ads</option>
          </select>
        </div>

        <textarea
          rows={4}
          value={pasteText}
          onChange={(e) => setPasteText(e.target.value)}
          placeholder={`Example:\n#news #churachandpur Winter Medical Camp Opens in New Lamka\nVolunteer doctors examined 120 residents today at the community hall...`}
          className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
          style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
        />

        <AdminImageField
          label="Attach Photo for WhatsApp Dispatch (Optional)"
          folder="whatsapp"
          imageUrl={pasteMediaUrl}
          onChangeImageUrl={setPasteMediaUrl}
          onStatus={setFeedback}
        />

        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold tracking-wider uppercase text-white cursor-pointer"
          style={{ backgroundColor: "var(--ink)" }}
        >
          <Send className="h-3.5 w-3.5" />
          Parse &amp; Add to Intake Queue
        </button>
      </form>

      {/* Pending WhatsApp Queue */}
      <div>
        <h3 className="font-display mb-3 text-xl font-black" style={{ color: "var(--ink)" }}>
          Incoming WhatsApp Dispatches ({pendingItems.length} Pending)
        </h3>

        {loading ? (
          <p className="font-sans-ui text-xs" style={{ color: "var(--muted)" }}>
            Loading WhatsApp inbox...
          </p>
        ) : pendingItems.length === 0 ? (
          <div
            className="border p-6 text-center text-xs"
            style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)", color: "var(--muted)" }}
          >
            No pending messages in the WhatsApp queue. Paste a message above or send one via{" "}
            <code>/api/whatsapp/ingest</code>.
          </div>
        ) : (
          <div className="space-y-4">
            {pendingItems.map((item) => (
              <div
                key={item.id}
                className="border p-4"
                style={{ backgroundColor: "var(--paper)", borderColor: "var(--border-dark)" }}
              >
                <div className="font-sans-ui flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="px-2 py-0.5 text-[10px] font-bold uppercase text-white"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {item.district}
                    </span>
                    <span className="font-bold" style={{ color: "var(--ink)" }}>
                      {item.sender_name}
                    </span>
                    <span style={{ color: "var(--muted)" }}>
                      • {new Date(item.received_at).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <select
                    value={item.target_section}
                    onChange={(e) =>
                      handleSectionChange(item.id, e.target.value as WhatsAppTargetSection)
                    }
                    className="border bg-transparent px-2 py-1 text-[11px] font-bold uppercase outline-none"
                    style={{ borderColor: "var(--gold)", color: "var(--ink)" }}
                  >
                    {Object.entries(SECTION_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        Target: {label}
                      </option>
                    ))}
                  </select>
                </div>

                <h4 className="font-display mt-2 text-lg font-bold" style={{ color: "var(--ink)" }}>
                  {item.headline}
                </h4>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                  {item.body}
                </p>

                <div className="mt-3">
                  <AdminImageField
                    label="Dispatch Image (Attach or Replace before Publishing)"
                    folder="whatsapp"
                    imageUrl={item.media_url || ""}
                    onChangeImageUrl={(url) => handleItemMediaChange(item.id, url)}
                    onStatus={setFeedback}
                  />
                </div>

                <div className="font-sans-ui mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      await onPublishFromWhatsApp(item);
                      await handleStatusChange(item.id, "published");
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase text-white cursor-pointer"
                    style={{ backgroundColor: "#1b7a3d" }}
                  >
                    <Check className="h-3.5 w-3.5" />
                    Publish to {SECTION_LABELS[item.target_section]}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStatusChange(item.id, "dismissed")}
                    className="inline-flex items-center gap-1 border px-3 py-1.5 text-xs font-bold uppercase cursor-pointer"
                    style={{ borderColor: "var(--border-dark)", color: "var(--red)" }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recently Processed */}
      {inbox.some((i) => i.status !== "pending") && (
        <div className="border-t pt-4" style={{ borderColor: "var(--border)" }}>
          <p className="font-sans-ui mb-2 flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
            <FileText className="h-3.5 w-3.5" />
            Processed History ({inbox.filter((i) => i.status !== "pending").length})
          </p>
          <div className="space-y-1.5 text-xs">
            {inbox
              .filter((i) => i.status !== "pending")
              .slice(0, 5)
              .map((h) => (
                <div key={h.id} className="font-sans-ui flex items-center justify-between" style={{ color: "var(--ink-light)" }}>
                  <span className="truncate">
                    [{h.status.toUpperCase()}] {h.headline}
                  </span>
                  <span className="shrink-0 pl-2 uppercase text-[10px]" style={{ color: "var(--muted)" }}>
                    {h.target_section}
                  </span>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
