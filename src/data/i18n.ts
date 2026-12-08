import type { DistrictSlug, Language } from "@/types/news";

export const DISTRICTS: { slug: DistrictSlug; labelEn: string; labelKuki: string; accent: string }[] = [
  { slug: "all", labelEn: "All Districts", labelKuki: "District Jouse", accent: "var(--ink)" },
  { slug: "churachandpur", labelEn: "Churachandpur", labelKuki: "Churachandpur (Lamka)", accent: "var(--red)" },
  { slug: "kangpokpi", labelEn: "Kangpokpi", labelKuki: "Kangpokpi (Sadar Hills)", accent: "#6b1414" },
  { slug: "jiribam", labelEn: "Jiribam", labelKuki: "Jiribam", accent: "var(--gold)" },
  { slug: "chandel", labelEn: "Chandel", labelKuki: "Chandel", accent: "var(--ink-light)" },
];

export const UI_COPY: Record<
  Language,
  {
    tagline: string;
    breaking: string;
    frontPage: string;
    saheiMagazine: string;
    sports: string;
    jobs: string;
    schemes: string;
    weather: string;
    subscribe: string;
    about: string;
    distribution: string;
    saved: string;
    allStories: string;
    audioBriefing: string;
    listenSummary: string;
    shareQuote: string;
    readMore: string;
    minutesRead: string;
    noStories: string;
  }
> = {
  en: {
    tagline: "From the Hills, For the Hills — Dignified Regional Journalism",
    breaking: "Breaking",
    frontPage: "Front Page",
    saheiMagazine: "Sahei Magazine",
    sports: "Sports",
    jobs: "Local Jobs",
    schemes: "Govt Schemes",
    weather: "Weather",
    subscribe: "Subscribe ₹60",
    about: "About",
    distribution: "Distribution",
    saved: "Saved",
    allStories: "Regional Dispatches",
    audioBriefing: "Daily 2-Min Audio Briefing",
    listenSummary: "Listen to Briefing",
    shareQuote: "Quote Card",
    readMore: "Read Full Story",
    minutesRead: "min read",
    noStories: "No stories match this district filter yet.",
  },
  kuki: {
    tagline: "Lhanggam a kon, Lhanggam ding — Thudik le Chitah Thuthang",
    breaking: "Thuthang Loi",
    frontPage: "Mai Masa",
    saheiMagazine: "Sahei Magazine",
    sports: "Kimawlna",
    jobs: "Sepna",
    schemes: "Govt Panpina",
    weather: "Khuo-Dinmun",
    subscribe: "Kikhum ₹60",
    about: "Thu-Kichen",
    distribution: "Hopdohna",
    saved: "Kikoiho",
    allStories: "Lhanggam Thuthangho",
    audioBriefing: "Tunin Minute 2 Audio Thuthang",
    listenSummary: "Ngai Din",
    shareQuote: "Quote Card",
    readMore: "Sim Be Din",
    minutesRead: "min sim",
    noStories: "Hiche filter noiyah thuthang aum nailou ahi.",
  },
};

