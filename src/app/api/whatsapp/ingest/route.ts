import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { getSupabaseClient } from "@/lib/supabase";
import { parseWhatsAppMessage } from "@/lib/whatsappParser";
import type { WhatsAppInboxItem } from "@/types/news";

const LOCAL_FILE = path.join(process.cwd(), ".data", "whatsapp-inbox.json");

const SEED_WHATSAPP_INBOX: WhatsAppInboxItem[] = [
  {
    id: "wa-seed-1",
    sender_name: "Paolen Haokip (Lamka Bureau)",
    group_name: "Thinglhang Reporters Group",
    target_section: "news",
    district: "churachandpur",
    headline: "Community Night Library Opens Extended Hours for Board Exam Students in Tuibong",
    excerpt:
      "Volunteers in Tuibong have equipped the community hall with solar study lamps and quiet reading tables until 9:30 PM daily.",
    body: "CHURACHANDPUR — Volunteers in Tuibong have equipped the community hall with solar study lamps and quiet reading tables until 9:30 PM daily for Class X and XII students preparing for board exams.",
    raw_message:
      "#news #churachandpur Community Night Library Opens Extended Hours for Board Exam Students in Tuibong\nVolunteers in Tuibong have equipped the community hall with solar study lamps...",
    is_breaking: false,
    is_premium: false,
    status: "pending",
    received_at: "2026-12-08T08:15:00Z",
  },
  {
    id: "wa-seed-2",
    sender_name: "Thangminlen Kipgen (Kangpokpi)",
    group_name: "Thinglhang Reporters Group",
    target_section: "sports",
    district: "kangpokpi",
    headline: "Sadar Hills U-19 Football Trials Set for Dec 14 at Brig. Thomas Ground",
    excerpt:
      "District youth clubs invited to send two forwards and one goalkeeper per village team starting 8:00 AM.",
    body: "KANGPOKPI — District youth clubs are invited to send players for open U-19 football selection trials at Brig. Thomas Ground on December 14 starting 8:00 AM.",
    raw_message:
      "#sports #kangpokpi Sadar Hills U-19 Football Trials Set for Dec 14 at Brig. Thomas Ground\nDistrict youth clubs invited...",
    is_breaking: false,
    is_premium: false,
    status: "pending",
    received_at: "2026-12-08T09:05:00Z",
  },
];

async function readLocalInbox(): Promise<WhatsAppInboxItem[]> {
  try {
    const content = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(content) as WhatsAppInboxItem[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_WHATSAPP_INBOX;
  } catch {
    return SEED_WHATSAPP_INBOX;
  }
}

async function writeLocalInbox(items: WhatsAppInboxItem[]) {
  await fs.mkdir(path.dirname(LOCAL_FILE), { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(items, null, 2), "utf8");
}

export async function GET() {
  const supabase = getSupabaseClient();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("whatsapp_inbox")
        .select("*")
        .order("received_at", { ascending: false })
        .limit(50);
      if (!error && data) {
        return NextResponse.json({ items: data });
      }
    } catch {
      // fall through to local inbox
    }
  }

  const items = await readLocalInbox();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const configuredSecret = process.env.WHATSAPP_WEBHOOK_SECRET;
  if (configuredSecret) {
    const provided = req.headers.get("x-whatsapp-secret");
    if (provided !== configuredSecret) {
      return NextResponse.json({ error: "Unauthorized webhook secret" }, { status: 401 });
    }
  }

  try {
    const payload = await req.json();
    const rawMessage = String(payload.message || payload.text || "").trim();
    if (!rawMessage) {
      return NextResponse.json(
        { error: "Missing 'message' field in request body" },
        { status: 400 }
      );
    }

    const sender = String(payload.sender || payload.sender_name || "WhatsApp Reporter");
    const groupName = String(payload.groupName || payload.group_name || "Thinglhang Reporters Group");
    const mediaUrl = payload.mediaUrl || payload.media_url || null;

    const parsed = parseWhatsAppMessage(rawMessage, sender);
    const targetSection = payload.target_section || parsed.target_section;

    const newItem: WhatsAppInboxItem = {
      id: `wa-${Date.now()}`,
      sender_name: parsed.sender_name,
      group_name: groupName,
      target_section: targetSection,
      district: payload.district || parsed.district,
      headline: payload.headline || parsed.headline,
      excerpt: payload.excerpt || parsed.excerpt,
      body: payload.body || parsed.body,
      raw_message: parsed.raw_message,
      media_url: mediaUrl,
      is_breaking: Boolean(payload.is_breaking ?? parsed.is_breaking),
      is_premium: Boolean(payload.is_premium ?? parsed.is_premium),
      status: "pending",
      received_at: new Date().toISOString(),
    };

    const supabase = getSupabaseClient();
    if (supabase) {
      const { data, error } = await supabase
        .from("whatsapp_inbox")
        .insert({
          sender_name: newItem.sender_name,
          group_name: newItem.group_name,
          target_section: newItem.target_section,
          district: newItem.district,
          headline: newItem.headline,
          excerpt: newItem.excerpt,
          body: newItem.body,
          raw_message: newItem.raw_message,
          media_url: newItem.media_url,
          is_breaking: newItem.is_breaking,
          is_premium: newItem.is_premium,
          status: "pending",
        })
        .select()
        .single();

      if (!error && data) {
        return NextResponse.json({ ok: true, item: data }, { status: 201 });
      }
    }

    const current = await readLocalInbox();
    const updated = [newItem, ...current].slice(0, 100);
    await writeLocalInbox(updated);

    return NextResponse.json({ ok: true, item: newItem }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, media_url, target_section } = body;
    if (!id) {
      return NextResponse.json({ error: "Missing id" }, { status: 400 });
    }

    const updates: Record<string, unknown> = {};
    if (status !== undefined) updates.status = status;
    if (media_url !== undefined) updates.media_url = media_url;
    if (target_section !== undefined) updates.target_section = target_section;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No update fields provided" }, { status: 400 });
    }

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("whatsapp_inbox").update(updates).eq("id", id);
    }

    const current = await readLocalInbox();
    const updated = current.map((item) =>
      item.id === id ? { ...item, ...updates } : item
    );
    await writeLocalInbox(updated);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
}
