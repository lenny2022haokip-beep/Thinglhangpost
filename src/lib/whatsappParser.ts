import type { WhatsAppInboxItem, WhatsAppTargetSection } from "@/types/news";

export interface ParsedWhatsAppDraft {
  sender_name: string;
  target_section: WhatsAppTargetSection;
  district: "churachandpur" | "kangpokpi" | "jiribam" | "chandel";
  headline: string;
  excerpt: string;
  body: string;
  quote_highlight: string;
  is_breaking: boolean;
  is_premium: boolean;
  raw_message: string;
}

const SECTION_KEYWORDS: [RegExp, WhatsAppTargetSection][] = [
  [/#(sports|football|archery|badminton|athletics|match)\b/i, "sports"],
  [/#(jobs?|vacancy|hiring|opening|career)\b/i, "jobs"],
  [/#(schemes?|govt|scholarship|recruitment|mpsc)\b/i, "schemes"],
  [/#(weather|fog|rain|forecast|climate)\b/i, "weather"],
  [/#(sahei|magazine|essay|poem|culture)\b/i, "sahei"],
  [/#(ads?|classified|sponsor|promo)\b/i, "ads"],
  [/#(news|breaking|editorial|dispatch|hill)\b/i, "news"],
];

const DISTRICT_KEYWORDS: [RegExp, ParsedWhatsAppDraft["district"]][] = [
  [/\b(churachandpur|lamka|ccpur|tuibong)\b|#churachandpur|#lamka/i, "churachandpur"],
  [/\b(kangpokpi|sadar hills|motbung|nh-2)\b|#kangpokpi/i, "kangpokpi"],
  [/\b(jiribam|jiri)\b|#jiribam/i, "jiribam"],
  [/\b(chandel|pallel)\b|#chandel/i, "chandel"],
];

export function parseWhatsAppMessage(
  rawText: string,
  fallbackSender = "WhatsApp Reporter"
): ParsedWhatsAppDraft {
  let sender = fallbackSender;
  let cleaned = rawText.trim();

  // Handle WhatsApp exported chat line prefix: "12/08/26, 9:15 AM - Sender Name: message"
  const waPrefixMatch = cleaned.match(
    /^\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}(?:\s*[APap][Mm])?\s*-\s*([^:]+):\s*([\s\S]*)$/
  );
  if (waPrefixMatch) {
    sender = waPrefixMatch[1].trim();
    cleaned = waPrefixMatch[2].trim();
  }

  let target_section: WhatsAppTargetSection = "news";
  for (const [regex, section] of SECTION_KEYWORDS) {
    if (regex.test(cleaned)) {
      target_section = section;
      break;
    }
  }

  let district: ParsedWhatsAppDraft["district"] = "churachandpur";
  for (const [regex, dist] of DISTRICT_KEYWORDS) {
    if (regex.test(cleaned)) {
      district = dist;
      break;
    }
  }

  const is_breaking = /#breaking\b|\bbreaking\b/i.test(cleaned);
  const is_premium = /#premium\b|#subscriber\b/i.test(cleaned);

  // Strip hashtag directives to get clean editorial copy
  const textWithoutTags = cleaned
    .replace(/#[a-zA-Z0-9_-]+/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const lines = textWithoutTags
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const headline = (lines[0] || "Field Dispatch from the Hills").replace(/^\*+|\*+$/g, "");
  const bodyLines = lines.slice(1);
  const body =
    bodyLines.length > 0
      ? bodyLines.join("\n\n")
      : headline;

  const firstSentence = body.split(/(?<=[.!?])\s+/)[0] || headline;
  const excerpt =
    firstSentence.length > 180 ? `${firstSentence.slice(0, 177)}...` : firstSentence;

  // Look for quoted text inside "..." for Quote Card highlight
  const quoteMatch = body.match(/["“]([^"”]{20,180})["”]/);
  const quote_highlight = quoteMatch ? quoteMatch[1] : excerpt;

  return {
    sender_name: sender,
    target_section,
    district,
    headline,
    excerpt,
    body,
    quote_highlight,
    is_breaking,
    is_premium,
    raw_message: rawText.trim(),
  };
}

export function parseWhatsAppChatExport(chatTxt: string): WhatsAppInboxItem[] {
  const blocks = chatTxt.split(
    /(?=\n?\d{1,2}\/\d{1,2}\/\d{2,4},?\s+\d{1,2}:\d{2}(?:\s*[APap][Mm])?\s*-\s*)/
  );

  const items: WhatsAppInboxItem[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const raw = blocks[i].trim();
    if (!raw || raw.includes("Messages and calls are end-to-end encrypted")) continue;
    // Skip system join/leave messages without a colon after dash
    if (!/^\d{1,2}\/\d{1,2}\/\d{2,4}.*-\s*[^:]+:\s*/.test(raw) && blocks.length > 1) {
      continue;
    }
    const parsed = parseWhatsAppMessage(raw);
    if (parsed.headline.length < 5) continue;
    items.push({
      id: `wa-import-${Date.now()}-${i}`,
      sender_name: parsed.sender_name,
      group_name: "WhatsApp Reporters Group",
      target_section: parsed.target_section,
      district: parsed.district,
      headline: parsed.headline,
      excerpt: parsed.excerpt,
      body: parsed.body,
      raw_message: parsed.raw_message,
      is_breaking: parsed.is_breaking,
      is_premium: parsed.is_premium,
      status: "pending",
      received_at: new Date().toISOString(),
    });
  }

  return items;
}
