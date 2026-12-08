export type Language = "en" | "kuki";

export type DistrictSlug =
  | "all"
  | "churachandpur"
  | "kangpokpi"
  | "jiribam"
  | "chandel";

export type CsoTag = "ITLF" | "CoTU" | "KSO" | "Kuki Inpi";

export interface Article {
  id: string;
  slug: string;
  district: Exclude<DistrictSlug, "all"> | "all-hills";
  category: "cso-desk" | "breaking" | "human-interest" | "official" | "editorial";
  cso_tag?: CsoTag | null;
  title_en: string;
  title_kuki?: string | null;
  excerpt_en: string;
  excerpt_kuki?: string | null;
  body_en: string;
  body_kuki?: string | null;
  quote_highlight?: string | null;
  image_url?: string | null;
  image_caption?: string | null;
  image_credit?: string | null;
  author_name: string;
  read_minutes: number;
  is_featured: boolean;
  is_breaking: boolean;
  is_premium?: boolean;
  status: "draft" | "published" | "archived";
  published_at: string;
}

export interface SaheiIssue {
  id: string;
  issue_number: number;
  published_month: string;
  title_en: string;
  title_kuki?: string | null;
  subtitle_en: string;
  subtitle_kuki?: string | null;
  cover_image_url?: string | null;
  editors_note_en: string;
  editors_note_kuki?: string | null;
  body_en: string;
  body_kuki?: string | null;
  is_premium: boolean;
  status: "draft" | "published" | "archived";
}

export type SubscriptionPlanId =
  | "monthly_60"
  | "quarterly_120_exempt"
  | "one_month_exemption";

export interface ReaderSubscription {
  id: string;
  subscriber_name: string;
  contact: string;
  plan_type: SubscriptionPlanId;
  amount_inr: number;
  payment_ref?: string | null;
  status: "pending_verification" | "active" | "grace_exemption" | "expired";
  started_at: string;
  expires_at: string;
}

export type AdSlot = "leaderboard" | "classifieds" | "showcase";

export interface LocalAd {
  id: string;
  slot: AdSlot;
  business_name: string;
  district: string;
  category: string;
  headline: string;
  description: string;
  contact_text: string;
  badge: string;
  image_url?: string | null;
}

export interface SportsMatch {
  id: string;
  sport: "Football" | "Archery" | "Badminton" | "Athletics";
  tournament: string;
  district: string;
  home_team: string;
  away_team: string;
  score: string;
  status: "Final" | "Upcoming" | "Live";
  match_date: string;
  venue: string;
}

export interface SportsStory {
  id: string;
  sport: "Football" | "Archery" | "Badminton" | "Athletics";
  district: string;
  title_en: string;
  title_kuki: string;
  excerpt_en: string;
  excerpt_kuki: string;
  body_en: string;
  image_url?: string;
  author: string;
  published_at: string;
}

export interface LocalJob {
  id: string;
  title_en: string;
  title_kuki: string;
  employer: string;
  district: "Churachandpur" | "Kangpokpi" | "Jiribam" | "Chandel";
  sector: "Education" | "Healthcare" | "Technical & Solar" | "Community & NGO" | "Transport & Trade";
  job_type: "Full-Time" | "Part-Time" | "Contract" | "Apprenticeship";
  salary_text: string;
  deadline: string;
  qualification: string;
  description: string;
  apply_contact: string;
  image_url?: string | null;
}

export interface GovtScheme {
  id: string;
  title_en: string;
  title_kuki: string;
  level: "Manipur State" | "Central / All-India";
  category: "Students & Youth" | "Farmers & Livelihood" | "Health & Women" | "Social Welfare";
  department: string;
  benefit_summary: string;
  eligibility: string;
  documents: string;
  official_url: string;
  official_label: string;
  image_url?: string | null;
}

export interface GovtRecruitmentPortal {
  id: string;
  name: string;
  scope: "Manipur State" | "All-India / Central";
  sector: string;
  posts_covered: string;
  url: string;
  domain_label: string;
}

export interface DistrictWeather {
  slug: "churachandpur" | "kangpokpi" | "jiribam" | "chandel";
  name: string;
  lat: number;
  lon: number;
  temp_c: number;
  feels_like_c: number;
  condition: string;
  humidity: number;
  wind_kmh: number;
  rain_chance: number;
  highway_advisory: string;
  farm_tip: string;
  image_url?: string | null;
  forecast: { day: string; high: number; low: number; condition: string }[];
}

export interface AudioBriefing {
  id: string;
  title_en: string;
  title_kuki?: string | null;
  summary_en: string;
  summary_kuki?: string | null;
  duration_seconds: number;
  audio_url_en?: string | null;
  audio_url_kuki?: string | null;
  published_date: string;
  is_active: boolean;
}

export type WhatsAppTargetSection =
  | "news"
  | "sports"
  | "jobs"
  | "schemes"
  | "weather"
  | "sahei"
  | "ads";

export interface WhatsAppInboxItem {
  id: string;
  sender_name: string;
  group_name: string;
  target_section: WhatsAppTargetSection;
  district: "churachandpur" | "kangpokpi" | "jiribam" | "chandel";
  headline: string;
  excerpt: string;
  body: string;
  raw_message: string;
  media_url?: string | null;
  is_breaking: boolean;
  is_premium: boolean;
  status: "pending" | "published" | "dismissed";
  received_at: string;
}

export interface WeatherAdvisory {
  id: string;
  district_slug: "churachandpur" | "kangpokpi" | "jiribam" | "chandel";
  condition: string;
  temp_c?: number | null;
  highway_advisory: string;
  farm_tip: string;
  image_url?: string | null;
  updated_at: string;
}

