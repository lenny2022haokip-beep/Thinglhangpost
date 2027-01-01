"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  CloudSun,
  Crown,
  Database,
  FilePlus2,
  Headphones,
  Landmark,
  Megaphone,
  MessageSquare,
  Trophy,
} from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  mergeCmsList,
  readLocalCms,
  removeLocalCms,
  upsertLocalCms,
  type CmsCollectionKey,
  type LocalCmsData,
} from "@/lib/localCmsStore";
import {
  SEED_ARTICLES,
  SEED_BRIEFING,
  SEED_GOVT_SCHEMES,
  SEED_LOCAL_ADS,
  SEED_LOCAL_JOBS,
  SEED_RECRUITMENT_PORTALS,
  SEED_SAHEI_ISSUES,
  SEED_SPORTS_MATCHES,
  SEED_SPORTS_STORIES,
  SEED_WEATHER,
} from "@/data/seed";
import type {
  Article,
  AudioBriefing,
  GovtRecruitmentPortal,
  GovtScheme,
  LocalAd,
  LocalJob,
  ReaderSubscription,
  SaheiIssue,
  SportsMatch,
  SportsStory,
  WeatherAdvisory,
  WhatsAppInboxItem,
} from "@/types/news";
import { MastheadHeader } from "@/components/MastheadHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { WhatsAppIntakeTab } from "@/components/WhatsAppIntakeTab";
import { AdminImageField } from "@/components/AdminImageField";
import { AdminExistingList } from "@/components/AdminExistingList";

type AdminTab =
  | "whatsapp"
  | "article"
  | "sahei"
  | "sports"
  | "jobs"
  | "schemes"
  | "weather"
  | "ads"
  | "audio"
  | "subscriptions";

function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

const SEED_WEATHER_ADVISORIES: WeatherAdvisory[] = SEED_WEATHER.map((w) => ({
  id: `wx-${w.slug}`,
  district_slug: w.slug,
  condition: w.condition,
  temp_c: w.temp_c,
  highway_advisory: w.highway_advisory,
  farm_tip: w.farm_tip,
  image_url: w.image_url || null,
  updated_at: "2026-12-08T06:00:00Z",
}));

function EditModeBanner({ label, onCancel }: { label: string; onCancel: () => void }) {
  return (
    <div
      className="font-sans-ui flex flex-wrap items-center justify-between gap-2 border px-3 py-2 text-xs font-bold"
      style={{ backgroundColor: "var(--gold-pale)", borderColor: "var(--gold)", color: "#1b1209" }}
    >
      <span>Editing Existing Entry: {label}</span>
      <button
        type="button"
        onClick={onCancel}
        className="border px-2.5 py-0.5 text-[10px] uppercase cursor-pointer"
        style={{ borderColor: "#1b1209", color: "#1b1209" }}
      >
        Cancel Edit
      </button>
    </div>
  );
}

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("whatsapp");
  const [localCms, setLocalCms] = useState<LocalCmsData>(() => readLocalCms());
  const [subscriptions, setSubscriptions] = useState<ReaderSubscription[]>([
    {
      id: "sub-demo-1",
      subscriber_name: "Thangboi Haokip",
      contact: "98620-41209",
      plan_type: "quarterly_120_exempt",
      amount_inr: 120,
      payment_ref: "UPI-433918274110",
      status: "active",
      started_at: "2026-12-01T08:00:00Z",
      expires_at: "2027-03-01T08:00:00Z",
    },
    {
      id: "sub-demo-2",
      subscriber_name: "Nemneilhing Kipgen",
      contact: "nemnei@hillsmail.in",
      plan_type: "one_month_exemption",
      amount_inr: 0,
      status: "grace_exemption",
      started_at: "2026-12-02T09:30:00Z",
      expires_at: "2027-01-01T09:30:00Z",
    },
  ]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Base collections (Supabase live rows when connected, else seed starter items)
  const [baseArticles, setBaseArticles] = useState<Article[]>(SEED_ARTICLES);
  const [baseSahei, setBaseSahei] = useState<SaheiIssue[]>(SEED_SAHEI_ISSUES);
  const [baseMatches, setBaseMatches] = useState<SportsMatch[]>(SEED_SPORTS_MATCHES);
  const [baseSpStories, setBaseSpStories] = useState<SportsStory[]>(SEED_SPORTS_STORIES);
  const [baseJobs, setBaseJobs] = useState<LocalJob[]>(SEED_LOCAL_JOBS);
  const [baseSchemes, setBaseSchemes] = useState<GovtScheme[]>(SEED_GOVT_SCHEMES);
  const [basePortals, setBasePortals] = useState<GovtRecruitmentPortal[]>(SEED_RECRUITMENT_PORTALS);
  const [baseWeather, setBaseWeather] = useState<WeatherAdvisory[]>(SEED_WEATHER_ADVISORIES);
  const [baseAds, setBaseAds] = useState<LocalAd[]>(SEED_LOCAL_ADS);
  const [baseAudio, setBaseAudio] = useState<AudioBriefing[]>([SEED_BRIEFING]);

  // Active Editing IDs per section (null = Create New mode)
  const [editingArticleId, setEditingArticleId] = useState<string | null>(null);
  const [editingSaheiId, setEditingSaheiId] = useState<string | null>(null);
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [editingSpStoryId, setEditingSpStoryId] = useState<string | null>(null);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [editingSchemeId, setEditingSchemeId] = useState<string | null>(null);
  const [editingPortalId, setEditingPortalId] = useState<string | null>(null);
  const [editingWxId, setEditingWxId] = useState<string | null>(null);
  const [editingAdId, setEditingAdId] = useState<string | null>(null);
  const [editingAudioId, setEditingAudioId] = useState<string | null>(null);

  // News Article state
  const [titleEn, setTitleEn] = useState("");
  const [titleKuki, setTitleKuki] = useState("");
  const [district, setDistrict] = useState<Article["district"]>("churachandpur");
  const [category, setCategory] = useState<Article["category"]>("editorial");
  const [csoTag, setCsoTag] = useState("");
  const [excerptEn, setExcerptEn] = useState("");
  const [bodyEn, setBodyEn] = useState("");
  const [quoteHighlight, setQuoteHighlight] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageCaption, setImageCaption] = useState("");
  const [imageCredit, setImageCredit] = useState("");
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  // Sahei Magazine state
  const [saheiIssueNumber, setSaheiIssueNumber] = useState(15);
  const [saheiMonth, setSaheiMonth] = useState("January 2027");
  const [saheiTitle, setSaheiTitle] = useState("");
  const [saheiSubtitle, setSaheiSubtitle] = useState("");
  const [saheiCoverUrl, setSaheiCoverUrl] = useState("/images/sahei-cover.jpg");
  const [saheiNote, setSaheiNote] = useState("");
  const [saheiBody, setSaheiBody] = useState("");

  // Sports Match + Story state
  const [matchSport, setMatchSport] = useState<SportsMatch["sport"]>("Football");
  const [matchTournament, setMatchTournament] = useState("");
  const [matchDistrict, setMatchDistrict] = useState("Churachandpur");
  const [matchHome, setMatchHome] = useState("");
  const [matchAway, setMatchAway] = useState("");
  const [matchScore, setMatchScore] = useState("");
  const [matchStatus, setMatchStatus] = useState<SportsMatch["status"]>("Final");
  const [matchDate, setMatchDate] = useState("");
  const [matchVenue, setMatchVenue] = useState("");

  const [spStorySport, setSpStorySport] = useState<SportsStory["sport"]>("Football");
  const [spStoryDistrict, setSpStoryDistrict] = useState("Churachandpur");
  const [spStoryTitle, setSpStoryTitle] = useState("");
  const [spStoryExcerpt, setSpStoryExcerpt] = useState("");
  const [spStoryBody, setSpStoryBody] = useState("");
  const [spStoryImage, setSpStoryImage] = useState("");

  // Local Job state
  const [jobTitle, setJobTitle] = useState("");
  const [jobEmployer, setJobEmployer] = useState("");
  const [jobDistrict, setJobDistrict] = useState<LocalJob["district"]>("Churachandpur");
  const [jobSector, setJobSector] = useState<LocalJob["sector"]>("Education");
  const [jobType, setJobType] = useState<LocalJob["job_type"]>("Full-Time");
  const [jobSalary, setJobSalary] = useState("");
  const [jobDeadline, setJobDeadline] = useState("");
  const [jobQualification, setJobQualification] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [jobContact, setJobContact] = useState("");
  const [jobImage, setJobImage] = useState("");

  // Govt Schemes + Portals state
  const [schemeTitle, setSchemeTitle] = useState("");
  const [schemeLevel, setSchemeLevel] = useState<GovtScheme["level"]>("Manipur State");
  const [schemeCat, setSchemeCat] = useState<GovtScheme["category"]>("Students & Youth");
  const [schemeDept, setSchemeDept] = useState("");
  const [schemeBenefit, setSchemeBenefit] = useState("");
  const [schemeEligibility, setSchemeEligibility] = useState("");
  const [schemeDocs, setSchemeDocs] = useState("");
  const [schemeUrl, setSchemeUrl] = useState("https://www.myscheme.gov.in");
  const [schemeImage, setSchemeImage] = useState("");

  const [portalName, setPortalName] = useState("");
  const [portalScope, setPortalScope] = useState<GovtRecruitmentPortal["scope"]>("Manipur State");
  const [portalSector, setPortalSector] = useState("");
  const [portalPosts, setPortalPosts] = useState("");
  const [portalUrl, setPortalUrl] = useState("https://mpscmanipur.gov.in");

  // Weather Advisory state
  const [wxDistrict, setWxDistrict] = useState<WeatherAdvisory["district_slug"]>("churachandpur");
  const [wxCondition, setWxCondition] = useState("Morning Mist & Clear Afternoon");
  const [wxTemp, setWxTemp] = useState("18");
  const [wxHighway, setWxHighway] = useState("");
  const [wxFarm, setWxFarm] = useState("");
  const [wxImage, setWxImage] = useState("");

  // Local Ad state
  const [adSlot, setAdSlot] = useState<LocalAd["slot"]>("classifieds");
  const [adBusiness, setAdBusiness] = useState("");
  const [adDistrict, setAdDistrict] = useState("Churachandpur");
  const [adCategory, setAdCategory] = useState("Local Business");
  const [adHeadline, setAdHeadline] = useState("");
  const [adDescription, setAdDescription] = useState("");
  const [adContact, setAdContact] = useState("");
  const [adImage, setAdImage] = useState("");

  // Audio Briefing state
  const [audioTitleEn, setAudioTitleEn] = useState("");
  const [audioSummaryEn, setAudioSummaryEn] = useState("");
  const [audioUrlEn, setAudioUrlEn] = useState("");
  const [audioUrlKuki, setAudioUrlKuki] = useState("");
  const [uploadingAudio, setUploadingAudio] = useState(false);

  useEffect(() => {
    setLocalCms(readLocalCms());
    const supabase = getSupabaseClient();
    if (!supabase) return;

    supabase
      .from("subscriptions")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) setSubscriptions(data as ReaderSubscription[]);
      });

    Promise.all([
      supabase.from("articles").select("*").order("published_at", { ascending: false }),
      supabase.from("sahei_issues").select("*").order("issue_number", { ascending: false }),
      supabase.from("sports_matches").select("*").order("created_at", { ascending: false }),
      supabase.from("sports_stories").select("*").order("published_at", { ascending: false }),
      supabase.from("local_jobs").select("*").order("created_at", { ascending: false }),
      supabase.from("govt_schemes").select("*").order("created_at", { ascending: false }),
      supabase.from("govt_recruitment_portals").select("*").order("created_at", { ascending: false }),
      supabase.from("weather_advisories").select("*").order("updated_at", { ascending: false }),
      supabase.from("local_ads").select("*").order("created_at", { ascending: false }),
      supabase.from("audio_briefings").select("*").order("published_date", { ascending: false }),
    ])
      .then(([artR, sahR, mR, sR, jR, schR, pR, wR, adR, audR]) => {
        if (artR.data && artR.data.length > 0) setBaseArticles(artR.data as Article[]);
        if (sahR.data && sahR.data.length > 0) setBaseSahei(sahR.data as SaheiIssue[]);
        if (mR.data && mR.data.length > 0) setBaseMatches(mR.data as SportsMatch[]);
        if (sR.data && sR.data.length > 0) setBaseSpStories(sR.data as SportsStory[]);
        if (jR.data && jR.data.length > 0) setBaseJobs(jR.data as LocalJob[]);
        if (schR.data && schR.data.length > 0) setBaseSchemes(schR.data as GovtScheme[]);
        if (pR.data && pR.data.length > 0) setBasePortals(pR.data as GovtRecruitmentPortal[]);
        if (wR.data && wR.data.length > 0) setBaseWeather(wR.data as WeatherAdvisory[]);
        if (adR.data && adR.data.length > 0) setBaseAds(adR.data as LocalAd[]);
        if (audR.data && audR.data.length > 0) setBaseAudio(audR.data as AudioBriefing[]);
      })
      .catch(() => {
        // fallback to starter seed lists
      });
  }, []);

  const managedArticles = mergeCmsList("articles", baseArticles, localCms);
  const managedSahei = mergeCmsList("saheiIssues", baseSahei, localCms);
  const managedMatches = mergeCmsList("sportsMatches", baseMatches, localCms);
  const managedSpStories = mergeCmsList("sportsStories", baseSpStories, localCms);
  const managedJobs = mergeCmsList("jobs", baseJobs, localCms);
  const managedSchemes = mergeCmsList("schemes", baseSchemes, localCms);
  const managedPortals = mergeCmsList("portals", basePortals, localCms);
  const managedWeather = mergeCmsList("weatherAdvisories", baseWeather, localCms);
  const managedAds = mergeCmsList("localAds", baseAds, localCms);
  const managedAudio = mergeCmsList("audioBriefings", baseAudio, localCms);

  const handleDeleteCmsItem = async (
    key: CmsCollectionKey,
    supabaseTable: string,
    id: string,
    label: string
  ) => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from(supabaseTable).delete().eq("id", id);
    }
    setLocalCms(removeLocalCms(key, id));
    if (key === "articles") setBaseArticles((p) => p.filter((x) => x.id !== id));
    if (key === "saheiIssues") setBaseSahei((p) => p.filter((x) => x.id !== id));
    if (key === "sportsMatches") setBaseMatches((p) => p.filter((x) => x.id !== id));
    if (key === "sportsStories") setBaseSpStories((p) => p.filter((x) => x.id !== id));
    if (key === "jobs") setBaseJobs((p) => p.filter((x) => x.id !== id));
    if (key === "schemes") setBaseSchemes((p) => p.filter((x) => x.id !== id));
    if (key === "portals") setBasePortals((p) => p.filter((x) => x.id !== id));
    if (key === "weatherAdvisories") setBaseWeather((p) => p.filter((x) => x.id !== id));
    if (key === "localAds") setBaseAds((p) => p.filter((x) => x.id !== id));
    if (key === "audioBriefings") setBaseAudio((p) => p.filter((x) => x.id !== id));
    setStatusMessage(`Deleted "${label}" across the platform.`);
  };

  const handleAudioUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "en" | "kuki"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const supabase = getSupabaseClient();
    if (!supabase) {
      const localUrl = URL.createObjectURL(file);
      if (target === "en") setAudioUrlEn(localUrl);
      else setAudioUrlKuki(localUrl);
      setStatusMessage("Local audio preview loaded.");
      return;
    }

    setUploadingAudio(true);
    const ext = file.name.split(".").pop() || "mp3";
    const filePath = `briefings/${Date.now()}-${target}.${ext}`;
    const { error } = await supabase.storage
      .from("audio-briefings")
      .upload(filePath, file, { upsert: false });
    if (error) {
      setStatusMessage(`Audio upload error: ${error.message}`);
      setUploadingAudio(false);
      return;
    }
    const { data } = supabase.storage.from("audio-briefings").getPublicUrl(filePath);
    if (target === "en") setAudioUrlEn(data.publicUrl);
    else setAudioUrlKuki(data.publicUrl);
    setUploadingAudio(false);
    setStatusMessage("Audio uploaded to Supabase Storage!");
  };

  // Publish from WhatsApp Group Intake straight into the chosen section!
  const handlePublishFromWhatsApp = async (item: WhatsAppInboxItem) => {
    const supabase = getSupabaseClient();
    const distLabel = capitalize(item.district);

    if (item.target_section === "news") {
      const slug = `${item.headline
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;
      const newArticle: Article = {
        id: `art-wa-${Date.now()}`,
        slug,
        district: item.district,
        category: item.is_breaking ? "breaking" : "editorial",
        title_en: item.headline,
        excerpt_en: item.excerpt,
        body_en: item.body,
        quote_highlight: item.excerpt,
        image_url: item.media_url || null,
        author_name: item.sender_name,
        read_minutes: Math.max(2, Math.ceil(item.body.split(/\s+/).length / 180)),
        is_featured: false,
        is_breaking: item.is_breaking,
        is_premium: item.is_premium,
        status: "published",
        published_at: new Date().toISOString(),
      };
      if (supabase) {
        await supabase.from("articles").insert({
          slug: newArticle.slug,
          district: newArticle.district,
          category: newArticle.category,
          title_en: newArticle.title_en,
          excerpt_en: newArticle.excerpt_en,
          body_en: newArticle.body_en,
          quote_highlight: newArticle.quote_highlight,
          image_url: newArticle.image_url,
          author_name: newArticle.author_name,
          read_minutes: newArticle.read_minutes,
          is_breaking: newArticle.is_breaking,
          is_premium: newArticle.is_premium,
          status: "published",
        });
      }
      setLocalCms(upsertLocalCms("articles", newArticle));
      setStatusMessage(`Published WhatsApp dispatch "${item.headline}" to Newsroom!`);
    } else if (item.target_section === "sports") {
      const story: SportsStory = {
        id: `sp-wa-${Date.now()}`,
        sport: "Football",
        district: distLabel,
        title_en: item.headline,
        title_kuki: item.headline,
        excerpt_en: item.excerpt,
        excerpt_kuki: item.excerpt,
        body_en: item.body,
        image_url: item.media_url || undefined,
        author: item.sender_name,
        published_at: new Date().toISOString().slice(0, 10),
      };
      if (supabase) {
        await supabase.from("sports_stories").insert({
          sport: story.sport,
          district: story.district,
          title_en: story.title_en,
          excerpt_en: story.excerpt_en,
          body_en: story.body_en,
          image_url: story.image_url || null,
          author: story.author,
        });
      }
      setLocalCms(upsertLocalCms("sportsStories", story));
      setStatusMessage(`Published WhatsApp dispatch "${item.headline}" to Sports Desk!`);
    } else if (item.target_section === "jobs") {
      const job: LocalJob = {
        id: `job-wa-${Date.now()}`,
        title_en: item.headline,
        title_kuki: item.headline,
        employer: item.sender_name,
        district: distLabel as LocalJob["district"],
        sector: "Community & NGO",
        job_type: "Full-Time",
        salary_text: "As per local norms",
        deadline: "Open until filled",
        qualification: "See dispatch details",
        description: item.body,
        image_url: item.media_url || null,
        apply_contact: `Contact ${item.sender_name}`,
      };
      if (supabase) {
        await supabase.from("local_jobs").insert({
          title_en: job.title_en,
          employer: job.employer,
          district: job.district,
          sector: job.sector,
          job_type: job.job_type,
          salary_text: job.salary_text,
          deadline: job.deadline,
          qualification: job.qualification,
          description: job.description,
          image_url: job.image_url,
          apply_contact: job.apply_contact,
        });
      }
      setLocalCms(upsertLocalCms("jobs", job));
      setStatusMessage(`Published WhatsApp job "${item.headline}" to Local Jobs!`);
    } else if (item.target_section === "schemes") {
      const scheme: GovtScheme = {
        id: `sch-wa-${Date.now()}`,
        title_en: item.headline,
        title_kuki: item.headline,
        level: "Manipur State",
        category: "Social Welfare",
        department: item.sender_name,
        benefit_summary: item.excerpt,
        eligibility: item.body,
        documents: "Aadhaar, Residence Certificate & Bank Passbook",
        image_url: item.media_url || null,
        official_url: "https://www.manipur.gov.in",
        official_label: "Verify on manipur.gov.in",
      };
      if (supabase) {
        await supabase.from("govt_schemes").insert({
          title_en: scheme.title_en,
          level: scheme.level,
          category: scheme.category,
          department: scheme.department,
          benefit_summary: scheme.benefit_summary,
          eligibility: scheme.eligibility,
          documents: scheme.documents,
          image_url: scheme.image_url,
          official_url: scheme.official_url,
          official_label: scheme.official_label,
        });
      }
      setLocalCms(upsertLocalCms("schemes", scheme));
      setStatusMessage(`Published WhatsApp update "${item.headline}" to Govt Schemes!`);
    } else if (item.target_section === "weather") {
      const advisory: WeatherAdvisory = {
        id: `wx-wa-${Date.now()}`,
        district_slug: item.district,
        condition: item.headline.slice(0, 48),
        highway_advisory: item.body,
        farm_tip: item.excerpt,
        image_url: item.media_url || null,
        updated_at: new Date().toISOString(),
      };
      if (supabase) {
        await supabase.from("weather_advisories").insert({
          district_slug: advisory.district_slug,
          condition: advisory.condition,
          highway_advisory: advisory.highway_advisory,
          farm_tip: advisory.farm_tip,
          image_url: advisory.image_url,
        });
      }
      setLocalCms(upsertLocalCms("weatherAdvisories", advisory));
      setStatusMessage(`Published WhatsApp weather advisory for ${distLabel}!`);
    } else if (item.target_section === "sahei") {
      const issue: SaheiIssue = {
        id: `sahei-wa-${Date.now()}`,
        issue_number: 15,
        published_month: "December 2026",
        title_en: item.headline,
        subtitle_en: item.excerpt,
        cover_image_url: item.media_url || "/images/sahei-cover.jpg",
        editors_note_en: `Submitted via WhatsApp by ${item.sender_name}.`,
        body_en: item.body,
        is_premium: item.is_premium,
        status: "published",
      };
      if (supabase) {
        await supabase.from("sahei_issues").insert({
          issue_number: issue.issue_number,
          published_month: issue.published_month,
          title_en: issue.title_en,
          subtitle_en: issue.subtitle_en,
          cover_image_url: issue.cover_image_url,
          editors_note_en: issue.editors_note_en,
          body_en: issue.body_en,
          is_premium: issue.is_premium,
          status: "published",
        });
      }
      setLocalCms(upsertLocalCms("saheiIssues", issue));
      setStatusMessage(`Published WhatsApp feature "${item.headline}" to Sahei Magazine!`);
    } else if (item.target_section === "ads") {
      const ad: LocalAd = {
        id: `ad-wa-${Date.now()}`,
        slot: "classifieds",
        business_name: item.sender_name,
        district: distLabel,
        category: "Local Classified",
        headline: item.headline,
        description: item.body,
        image_url: item.media_url || null,
        contact_text: `Contact ${item.sender_name}`,
        badge: "Sponsored Local",
      };
      if (supabase) {
        await supabase.from("local_ads").insert({
          slot: ad.slot,
          business_name: ad.business_name,
          district: ad.district,
          category: ad.category,
          headline: ad.headline,
          description: ad.description,
          image_url: ad.image_url,
          contact_text: ad.contact_text,
          badge: ad.badge,
          is_active: true,
        });
      }
      setLocalCms(upsertLocalCms("localAds", ad));
      setStatusMessage(`Published WhatsApp classified "${item.headline}" to Local Ads!`);
    }
  };

  const scrollToForm = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 160, behavior: "smooth" });
    }
  };

  const resetArticleForm = () => {
    setEditingArticleId(null);
    setTitleEn("");
    setTitleKuki("");
    setCsoTag("");
    setExcerptEn("");
    setBodyEn("");
    setQuoteHighlight("");
    setImageUrl("");
    setImageCaption("");
    setImageCredit("");
    setIsFeatured(false);
    setIsBreaking(false);
    setIsPremium(false);
  };

  const startEditArticle = (id: string) => {
    const item = managedArticles.find((a) => a.id === id);
    if (!item) return;
    setEditingArticleId(item.id);
    setTitleEn(item.title_en);
    setTitleKuki(item.title_kuki || "");
    setDistrict(item.district);
    setCategory(item.category);
    setCsoTag(item.cso_tag || "");
    setExcerptEn(item.excerpt_en);
    setBodyEn(item.body_en);
    setQuoteHighlight(item.quote_highlight || "");
    setImageUrl(item.image_url || "");
    setImageCaption(item.image_caption || "");
    setImageCredit(item.image_credit || "");
    setIsBreaking(Boolean(item.is_breaking));
    setIsFeatured(Boolean(item.is_featured));
    setIsPremium(Boolean(item.is_premium));
    scrollToForm();
  };

  const handlePublishArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingArticleId
      ? managedArticles.find((a) => a.id === editingArticleId)
      : undefined;
    const slug =
      existing?.slug ||
      `${titleEn
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}-${Date.now().toString().slice(-4)}`;

    const articleObj: Article = {
      id: existing?.id || `art-${Date.now()}`,
      slug,
      district,
      category: isBreaking ? "breaking" : category,
      cso_tag: (csoTag || null) as Article["cso_tag"],
      title_en: titleEn.trim(),
      title_kuki: titleKuki.trim() || null,
      excerpt_en: excerptEn.trim(),
      excerpt_kuki: existing?.excerpt_kuki || null,
      body_en: bodyEn.trim(),
      body_kuki: existing?.body_kuki || null,
      quote_highlight: quoteHighlight.trim() || null,
      image_url: imageUrl.trim() || null,
      image_caption: imageCaption.trim() || null,
      image_credit: imageCredit.trim() || null,
      author_name: existing?.author_name || "Thinglhang Editorial Desk",
      read_minutes: Math.max(2, Math.ceil(bodyEn.trim().split(/\s+/).length / 180)),
      is_featured: isFeatured,
      is_breaking: isBreaking,
      is_premium: isPremium,
      status: "published",
      published_at: existing?.published_at || new Date().toISOString(),
    };

    const payload = {
      slug: articleObj.slug,
      district: articleObj.district,
      category: articleObj.category,
      cso_tag: articleObj.cso_tag,
      title_en: articleObj.title_en,
      title_kuki: articleObj.title_kuki,
      excerpt_en: articleObj.excerpt_en,
      body_en: articleObj.body_en,
      quote_highlight: articleObj.quote_highlight,
      image_url: articleObj.image_url,
      image_caption: articleObj.image_caption,
      image_credit: articleObj.image_credit,
      is_featured: articleObj.is_featured,
      is_breaking: articleObj.is_breaking,
      is_premium: articleObj.is_premium,
      status: "published",
    };

    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingArticleId
        ? await supabase.from("articles").update(payload).eq("id", editingArticleId)
        : await supabase.from("articles").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      if (editingArticleId) {
        setBaseArticles((prev) =>
          prev.map((a) => (a.id === editingArticleId ? articleObj : a))
        );
      } else {
        setBaseArticles((prev) => [articleObj, ...prev]);
      }
      setStatusMessage(
        editingArticleId ? "Story updated in Supabase!" : "Story published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("articles", articleObj));
      setStatusMessage(
        editingArticleId
          ? `Updated "${articleObj.title_en}" live across Front Page!`
          : "Story published live to Front Page preview!"
      );
    }

    resetArticleForm();
  };

  const resetSaheiForm = () => {
    setEditingSaheiId(null);
    setSaheiTitle("");
    setSaheiSubtitle("");
    setSaheiCoverUrl("/images/sahei-cover.jpg");
    setSaheiNote("");
    setSaheiBody("");
  };

  const startEditSahei = (id: string) => {
    const iss = managedSahei.find((s) => s.id === id);
    if (!iss) return;
    setEditingSaheiId(iss.id);
    setSaheiIssueNumber(iss.issue_number);
    setSaheiMonth(iss.published_month);
    setSaheiTitle(iss.title_en);
    setSaheiSubtitle(iss.subtitle_en);
    setSaheiCoverUrl(iss.cover_image_url || "/images/sahei-cover.jpg");
    setSaheiNote(iss.editors_note_en || "");
    setSaheiBody(iss.body_en);
    scrollToForm();
  };

  const handlePublishSahei = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingSaheiId
      ? managedSahei.find((s) => s.id === editingSaheiId)
      : undefined;
    const issue: SaheiIssue = {
      id: existing?.id || `sahei-${Date.now()}`,
      issue_number: saheiIssueNumber,
      published_month: saheiMonth.trim(),
      title_en: saheiTitle.trim(),
      title_kuki: existing?.title_kuki || null,
      subtitle_en: saheiSubtitle.trim(),
      subtitle_kuki: existing?.subtitle_kuki || null,
      cover_image_url: saheiCoverUrl.trim() || "/images/sahei-cover.jpg",
      editors_note_en: saheiNote.trim(),
      editors_note_kuki: existing?.editors_note_kuki || null,
      body_en: saheiBody.trim(),
      body_kuki: existing?.body_kuki || null,
      is_premium: existing?.is_premium ?? true,
      status: "published",
    };
    const payload = {
      issue_number: issue.issue_number,
      published_month: issue.published_month,
      title_en: issue.title_en,
      subtitle_en: issue.subtitle_en,
      cover_image_url: issue.cover_image_url,
      editors_note_en: issue.editors_note_en,
      body_en: issue.body_en,
      is_premium: issue.is_premium,
      status: "published",
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingSaheiId
        ? await supabase.from("sahei_issues").update(payload).eq("id", editingSaheiId)
        : await supabase.from("sahei_issues").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      if (editingSaheiId) {
        setBaseSahei((prev) => prev.map((s) => (s.id === editingSaheiId ? issue : s)));
      } else {
        setBaseSahei((prev) => [issue, ...prev]);
      }
      setStatusMessage(
        editingSaheiId
          ? `Sahei Issue #${saheiIssueNumber} updated in Supabase!`
          : `Sahei Issue #${saheiIssueNumber} published to Supabase!`
      );
    } else {
      setLocalCms(upsertLocalCms("saheiIssues", issue));
      setStatusMessage(
        editingSaheiId
          ? `Sahei Issue #${saheiIssueNumber} updated live!`
          : `Sahei Issue #${saheiIssueNumber} published live to Magazine Center!`
      );
    }
    resetSaheiForm();
  };

  const resetMatchForm = () => {
    setEditingMatchId(null);
    setMatchTournament("");
    setMatchHome("");
    setMatchAway("");
    setMatchScore("");
    setMatchDate("");
    setMatchVenue("");
  };

  const startEditMatch = (id: string) => {
    const m = managedMatches.find((x) => x.id === id);
    if (!m) return;
    setEditingMatchId(m.id);
    setMatchSport(m.sport);
    setMatchTournament(m.tournament);
    setMatchDistrict(m.district);
    setMatchHome(m.home_team);
    setMatchAway(m.away_team);
    setMatchScore(m.score);
    setMatchStatus(m.status);
    setMatchDate(m.match_date);
    setMatchVenue(m.venue);
    scrollToForm();
  };

  const handlePublishMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    const match: SportsMatch = {
      id: editingMatchId || `sp-m-${Date.now()}`,
      sport: matchSport,
      tournament: matchTournament.trim(),
      district: matchDistrict,
      home_team: matchHome.trim(),
      away_team: matchAway.trim(),
      score: matchScore.trim(),
      status: matchStatus,
      match_date: matchDate.trim(),
      venue: matchVenue.trim(),
    };
    const payload = {
      sport: match.sport,
      tournament: match.tournament,
      district: match.district,
      home_team: match.home_team,
      away_team: match.away_team,
      score: match.score,
      status: match.status,
      match_date: match.match_date,
      venue: match.venue,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingMatchId
        ? await supabase.from("sports_matches").update(payload).eq("id", editingMatchId)
        : await supabase.from("sports_matches").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      setStatusMessage(
        editingMatchId ? "Sports match updated in Supabase!" : "Sports match published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("sportsMatches", match));
      setStatusMessage(
        editingMatchId ? "Sports match updated live on /sports!" : "Sports match published live to /sports!"
      );
    }
    resetMatchForm();
  };

  const resetSpStoryForm = () => {
    setEditingSpStoryId(null);
    setSpStoryTitle("");
    setSpStoryExcerpt("");
    setSpStoryBody("");
    setSpStoryImage("");
  };

  const startEditSpStory = (id: string) => {
    const s = managedSpStories.find((x) => x.id === id);
    if (!s) return;
    setEditingSpStoryId(s.id);
    setSpStorySport(s.sport);
    setSpStoryDistrict(s.district);
    setSpStoryTitle(s.title_en);
    setSpStoryExcerpt(s.excerpt_en);
    setSpStoryBody(s.body_en);
    setSpStoryImage(s.image_url || "");
    scrollToForm();
  };

  const handlePublishSportsStory = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingSpStoryId
      ? managedSpStories.find((s) => s.id === editingSpStoryId)
      : undefined;
    const story: SportsStory = {
      id: existing?.id || `sp-s-${Date.now()}`,
      sport: spStorySport,
      district: spStoryDistrict,
      title_en: spStoryTitle.trim(),
      title_kuki: spStoryTitle.trim(),
      excerpt_en: spStoryExcerpt.trim(),
      excerpt_kuki: spStoryExcerpt.trim(),
      body_en: spStoryBody.trim(),
      image_url: spStoryImage.trim() || undefined,
      author: existing?.author || "Thinglhang Sports Desk",
      published_at: existing?.published_at || new Date().toISOString().slice(0, 10),
    };
    const payload = {
      sport: story.sport,
      district: story.district,
      title_en: story.title_en,
      excerpt_en: story.excerpt_en,
      body_en: story.body_en,
      image_url: story.image_url || null,
      author: story.author,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingSpStoryId
        ? await supabase.from("sports_stories").update(payload).eq("id", editingSpStoryId)
        : await supabase.from("sports_stories").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      setStatusMessage(
        editingSpStoryId ? "Sports story updated in Supabase!" : "Sports story published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("sportsStories", story));
      setStatusMessage(
        editingSpStoryId ? "Sports story updated live on /sports!" : "Sports story published live to /sports!"
      );
    }
    resetSpStoryForm();
  };

  const resetJobForm = () => {
    setEditingJobId(null);
    setJobTitle("");
    setJobEmployer("");
    setJobSalary("");
    setJobDeadline("");
    setJobQualification("");
    setJobDescription("");
    setJobContact("");
    setJobImage("");
  };

  const startEditJob = (id: string) => {
    const j = managedJobs.find((x) => x.id === id);
    if (!j) return;
    setEditingJobId(j.id);
    setJobTitle(j.title_en);
    setJobEmployer(j.employer);
    setJobDistrict(j.district);
    setJobSector(j.sector);
    setJobType(j.job_type);
    setJobSalary(j.salary_text);
    setJobDeadline(j.deadline);
    setJobQualification(j.qualification);
    setJobDescription(j.description);
    setJobContact(j.apply_contact);
    setJobImage(j.image_url || "");
    scrollToForm();
  };

  const handlePublishJob = async (e: React.FormEvent) => {
    e.preventDefault();
    const job: LocalJob = {
      id: editingJobId || `job-${Date.now()}`,
      title_en: jobTitle.trim(),
      title_kuki: jobTitle.trim(),
      employer: jobEmployer.trim(),
      district: jobDistrict,
      sector: jobSector,
      job_type: jobType,
      salary_text: jobSalary.trim(),
      deadline: jobDeadline.trim(),
      qualification: jobQualification.trim(),
      description: jobDescription.trim(),
      image_url: jobImage.trim() || null,
      apply_contact: jobContact.trim(),
    };
    const payload = {
      title_en: job.title_en,
      employer: job.employer,
      district: job.district,
      sector: job.sector,
      job_type: job.job_type,
      salary_text: job.salary_text,
      deadline: job.deadline,
      qualification: job.qualification,
      description: job.description,
      image_url: job.image_url,
      apply_contact: job.apply_contact,
      is_active: true,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingJobId
        ? await supabase.from("local_jobs").update(payload).eq("id", editingJobId)
        : await supabase.from("local_jobs").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      setStatusMessage(
        editingJobId ? "Local Job updated in Supabase!" : "Local Job published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("jobs", job));
      setStatusMessage(
        editingJobId ? "Local Job updated live on /jobs!" : "Local Job published live to /jobs!"
      );
    }
    resetJobForm();
  };

  const resetSchemeForm = () => {
    setEditingSchemeId(null);
    setSchemeTitle("");
    setSchemeDept("");
    setSchemeBenefit("");
    setSchemeEligibility("");
    setSchemeDocs("");
    setSchemeUrl("https://www.myscheme.gov.in");
    setSchemeImage("");
  };

  const startEditScheme = (id: string) => {
    const sc = managedSchemes.find((x) => x.id === id);
    if (!sc) return;
    setEditingSchemeId(sc.id);
    setSchemeTitle(sc.title_en);
    setSchemeLevel(sc.level);
    setSchemeCat(sc.category);
    setSchemeDept(sc.department);
    setSchemeBenefit(sc.benefit_summary);
    setSchemeEligibility(sc.eligibility);
    setSchemeDocs(sc.documents);
    setSchemeUrl(sc.official_url);
    setSchemeImage(sc.image_url || "");
    scrollToForm();
  };

  const handlePublishScheme = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingSchemeId
      ? managedSchemes.find((x) => x.id === editingSchemeId)
      : undefined;
    const scheme: GovtScheme = {
      id: existing?.id || `sch-${Date.now()}`,
      title_en: schemeTitle.trim(),
      title_kuki: existing?.title_kuki || schemeTitle.trim(),
      level: schemeLevel,
      category: schemeCat,
      department: schemeDept.trim(),
      benefit_summary: schemeBenefit.trim(),
      eligibility: schemeEligibility.trim(),
      documents: schemeDocs.trim(),
      image_url: schemeImage.trim() || null,
      official_url: schemeUrl.trim(),
      official_label: existing?.official_label || "Apply via Official Portal",
    };
    const payload = {
      title_en: scheme.title_en,
      level: scheme.level,
      category: scheme.category,
      department: scheme.department,
      benefit_summary: scheme.benefit_summary,
      eligibility: scheme.eligibility,
      documents: scheme.documents,
      image_url: scheme.image_url,
      official_url: scheme.official_url,
      official_label: scheme.official_label,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingSchemeId
        ? await supabase.from("govt_schemes").update(payload).eq("id", editingSchemeId)
        : await supabase.from("govt_schemes").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      if (editingSchemeId) {
        setBaseSchemes((prev) => prev.map((s) => (s.id === editingSchemeId ? scheme : s)));
      } else {
        setBaseSchemes((prev) => [scheme, ...prev]);
      }
      setStatusMessage(
        editingSchemeId ? "Govt Scheme updated in Supabase!" : "Govt Scheme published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("schemes", scheme));
      setStatusMessage(
        editingSchemeId ? "Govt Scheme updated live on /schemes!" : "Govt Scheme published live to /schemes!"
      );
    }
    resetSchemeForm();
  };

  const resetPortalForm = () => {
    setEditingPortalId(null);
    setPortalName("");
    setPortalSector("");
    setPortalPosts("");
    setPortalUrl("https://mpscmanipur.gov.in");
  };

  const startEditPortal = (id: string) => {
    const p = managedPortals.find((x) => x.id === id);
    if (!p) return;
    setEditingPortalId(p.id);
    setPortalName(p.name);
    setPortalScope(p.scope);
    setPortalSector(p.sector);
    setPortalPosts(p.posts_covered);
    setPortalUrl(p.url);
    scrollToForm();
  };

  const handlePublishPortal = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanDomain = portalUrl.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
    const portal: GovtRecruitmentPortal = {
      id: editingPortalId || `rec-${Date.now()}`,
      name: portalName.trim(),
      scope: portalScope,
      sector: portalSector.trim(),
      posts_covered: portalPosts.trim(),
      url: portalUrl.trim(),
      domain_label: cleanDomain,
    };
    const payload = {
      name: portal.name,
      scope: portal.scope,
      sector: portal.sector,
      posts_covered: portal.posts_covered,
      url: portal.url,
      domain_label: portal.domain_label,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingPortalId
        ? await supabase
            .from("govt_recruitment_portals")
            .update(payload)
            .eq("id", editingPortalId)
        : await supabase.from("govt_recruitment_portals").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      if (editingPortalId) {
        setBasePortals((prev) => prev.map((p) => (p.id === editingPortalId ? portal : p)));
      } else {
        setBasePortals((prev) => [portal, ...prev]);
      }
      setStatusMessage(
        editingPortalId
          ? "Recruitment Portal updated in Supabase!"
          : "Recruitment Portal added to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("portals", portal));
      setStatusMessage(
        editingPortalId
          ? "Recruitment Portal updated live on /schemes!"
          : "Recruitment Portal added live to /schemes!"
      );
    }
    resetPortalForm();
  };

  const resetWeatherForm = () => {
    setEditingWxId(null);
    setWxCondition("Morning Mist & Clear Afternoon");
    setWxTemp("18");
    setWxHighway("");
    setWxFarm("");
    setWxImage("");
  };

  const startEditWeather = (id: string) => {
    const w = managedWeather.find((x) => x.id === id);
    if (!w) return;
    setEditingWxId(w.id);
    setWxDistrict(w.district_slug);
    setWxCondition(w.condition);
    setWxTemp(w.temp_c !== undefined && w.temp_c !== null ? String(w.temp_c) : "");
    setWxHighway(w.highway_advisory);
    setWxFarm(w.farm_tip);
    setWxImage(w.image_url || "");
    scrollToForm();
  };

  const handlePublishWeather = async (e: React.FormEvent) => {
    e.preventDefault();
    const advisory: WeatherAdvisory = {
      id: editingWxId || `wx-${wxDistrict}`,
      district_slug: wxDistrict,
      condition: wxCondition.trim(),
      temp_c: wxTemp ? Number(wxTemp) : null,
      highway_advisory: wxHighway.trim(),
      farm_tip: wxFarm.trim(),
      image_url: wxImage.trim() || null,
      updated_at: new Date().toISOString(),
    };
    const payload = {
      district_slug: advisory.district_slug,
      condition: advisory.condition,
      temp_c: advisory.temp_c,
      highway_advisory: advisory.highway_advisory,
      farm_tip: advisory.farm_tip,
      image_url: advisory.image_url,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingWxId
        ? await supabase.from("weather_advisories").update(payload).eq("id", editingWxId)
        : await supabase.from("weather_advisories").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      setStatusMessage(
        editingWxId
          ? "Weather Advisory updated in Supabase!"
          : "Weather Advisory published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("weatherAdvisories", advisory));
      setStatusMessage(
        editingWxId
          ? `Updated Weather Advisory for ${capitalize(wxDistrict)}!`
          : `Weather Advisory for ${capitalize(wxDistrict)} live on /weather!`
      );
    }
    resetWeatherForm();
  };

  const resetAdForm = () => {
    setEditingAdId(null);
    setAdBusiness("");
    setAdHeadline("");
    setAdDescription("");
    setAdContact("");
    setAdImage("");
  };

  const startEditAd = (id: string) => {
    const a = managedAds.find((x) => x.id === id);
    if (!a) return;
    setEditingAdId(a.id);
    setAdSlot(a.slot);
    setAdBusiness(a.business_name);
    setAdDistrict(a.district);
    setAdCategory(a.category);
    setAdHeadline(a.headline);
    setAdDescription(a.description);
    setAdContact(a.contact_text);
    setAdImage(a.image_url || "");
    scrollToForm();
  };

  const handlePublishAd = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingAdId ? managedAds.find((x) => x.id === editingAdId) : undefined;
    const ad: LocalAd = {
      id: existing?.id || `ad-${Date.now()}`,
      slot: adSlot,
      business_name: adBusiness.trim(),
      district: adDistrict,
      category: adCategory.trim(),
      headline: adHeadline.trim(),
      description: adDescription.trim(),
      image_url: adImage.trim() || null,
      contact_text: adContact.trim(),
      badge: existing?.badge || "Sponsored Local",
    };
    const payload = {
      slot: ad.slot,
      business_name: ad.business_name,
      district: ad.district,
      category: ad.category,
      headline: ad.headline,
      description: ad.description,
      image_url: ad.image_url,
      contact_text: ad.contact_text,
      badge: ad.badge,
      is_active: true,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingAdId
        ? await supabase.from("local_ads").update(payload).eq("id", editingAdId)
        : await supabase.from("local_ads").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      setStatusMessage(
        editingAdId ? "Local Ad updated in Supabase!" : "Local Ad published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("localAds", ad));
      setStatusMessage(
        editingAdId
          ? `Updated Local Ad "${ad.business_name}"!`
          : "Local Ad published live across the site!"
      );
    }
    resetAdForm();
  };

  const resetAudioForm = () => {
    setEditingAudioId(null);
    setAudioTitleEn("");
    setAudioSummaryEn("");
    setAudioUrlEn("");
    setAudioUrlKuki("");
  };

  const startEditAudio = (id: string) => {
    const au = managedAudio.find((x) => x.id === id);
    if (!au) return;
    setEditingAudioId(au.id);
    setAudioTitleEn(au.title_en);
    setAudioSummaryEn(au.summary_en);
    setAudioUrlEn(au.audio_url_en || "");
    setAudioUrlKuki(au.audio_url_kuki || "");
    scrollToForm();
  };

  const handlePublishAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing = editingAudioId
      ? managedAudio.find((x) => x.id === editingAudioId)
      : undefined;
    const briefing: AudioBriefing = {
      id: existing?.id || `aud-${Date.now()}`,
      title_en: audioTitleEn.trim(),
      title_kuki: existing?.title_kuki || null,
      summary_en: audioSummaryEn.trim(),
      summary_kuki: existing?.summary_kuki || null,
      audio_url_en: audioUrlEn.trim() || null,
      audio_url_kuki: audioUrlKuki.trim() || null,
      duration_seconds: existing?.duration_seconds || 120,
      published_date: existing?.published_date || new Date().toISOString().slice(0, 10),
      is_active: true,
    };
    const payload = {
      title_en: briefing.title_en,
      summary_en: briefing.summary_en,
      audio_url_en: briefing.audio_url_en,
      audio_url_kuki: briefing.audio_url_kuki,
      duration_seconds: briefing.duration_seconds,
      is_active: true,
    };
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = editingAudioId
        ? await supabase.from("audio_briefings").update(payload).eq("id", editingAudioId)
        : await supabase.from("audio_briefings").insert(payload);
      if (error) {
        setStatusMessage(`Error: ${error.message}`);
        return;
      }
      setStatusMessage(
        editingAudioId
          ? "Audio Briefing updated in Supabase!"
          : "Audio Briefing published to Supabase!"
      );
    } else {
      setLocalCms(upsertLocalCms("audioBriefings", briefing));
      setStatusMessage(
        editingAudioId
          ? "Audio Briefing updated live on Front Page!"
          : "Audio Briefing published live to Front Page!"
      );
    }
    resetAudioForm();
  };

  const updateSubscriptionStatus = async (
    id: string,
    status: ReaderSubscription["status"]
  ) => {
    const previous = subscriptions;
    setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, status } : s)));
    const supabase = getSupabaseClient();
    if (supabase) {
      const { error } = await supabase.from("subscriptions").update({ status }).eq("id", id);
      if (error) {
        setSubscriptions(previous);
        setStatusMessage(`Error: Unable to update pass status. ${error.message}`);
        return;
      }
    }
    setStatusMessage(`Pass status updated to ${status.replace(/_/g, " ")}.`);
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: "whatsapp", label: "WhatsApp Intake", icon: <MessageSquare className="h-4 w-4" aria-hidden="true" /> },
    { id: "article", label: "Newsroom", icon: <FilePlus2 className="h-4 w-4" aria-hidden="true" /> },
    { id: "sahei", label: "Sahei Magazine", icon: <BookOpen className="h-4 w-4" aria-hidden="true" /> },
    { id: "sports", label: "Sports Desk", icon: <Trophy className="h-4 w-4" aria-hidden="true" /> },
    { id: "jobs", label: "Local Jobs", icon: <Briefcase className="h-4 w-4" aria-hidden="true" /> },
    { id: "schemes", label: "Govt Schemes", icon: <Landmark className="h-4 w-4" aria-hidden="true" /> },
    { id: "weather", label: "Weather", icon: <CloudSun className="h-4 w-4" aria-hidden="true" /> },
    { id: "ads", label: "Local Ads", icon: <Megaphone className="h-4 w-4" aria-hidden="true" /> },
    { id: "audio", label: "Audio", icon: <Headphones className="h-4 w-4" aria-hidden="true" /> },
    {
      id: "subscriptions",
      label: `Passes (${subscriptions.length})`,
      icon: <Crown className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const isStatusError = Boolean(statusMessage && /^error\b/i.test(statusMessage.trim()));

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-6 md:px-6 md:py-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Front Page
          </Link>

          <div className="flex items-center gap-2">
            <span
              className="font-sans-ui inline-flex items-center gap-1.5 border px-3 py-1 text-xs font-semibold"
              style={{
                borderColor: "var(--border-dark)",
                backgroundColor: "var(--cream)",
                color: "var(--ink)",
              }}
            >
              <Database className="h-3.5 w-3.5" style={{ color: "var(--red)" }} aria-hidden="true" />
              {isSupabaseConfigured
                ? "Supabase Connected"
                : "Local Preview Mode (Instant Browser Sync)"}
            </span>
          </div>
        </div>

        <div
          className="border border-t-4 p-5 sm:p-8"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border-dark)",
            borderTopColor: "var(--gold)",
          }}
        >
            <h1 className="font-display text-3xl font-black" style={{ color: "var(--ink)" }}>
              Editorial Desk &amp; Multi-Section CMS
            </h1>
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              Ingest directly from your WhatsApp/Telegram bot queue or publish straight to any
              section of Thinglhang Post.
            </p>

            {/* Section Tabs */}
            <div
              role="tablist"
              aria-label="Editorial desk sections"
              className="font-sans-ui mt-6 flex flex-wrap gap-2 border-b pb-3"
              style={{ borderColor: "var(--border)" }}
            >
              {tabs.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setStatusMessage(null);
                    }}
                    className="flex min-h-[38px] items-center gap-1.5 border px-3 py-2 text-xs font-bold uppercase tabular-nums transition-colors cursor-pointer"
                    style={{
                      backgroundColor: active ? "var(--ink)" : "transparent",
                      borderColor: active ? "var(--ink)" : "var(--border-dark)",
                      color: active ? "var(--cream)" : "var(--ink)",
                    }}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div
              role={isStatusError ? "alert" : "status"}
              aria-live={isStatusError ? "assertive" : "polite"}
              aria-atomic="true"
              className={
                statusMessage
                  ? "font-sans-ui mt-4 border px-4 py-2.5 text-xs font-semibold"
                  : "sr-only"
              }
              style={
                statusMessage
                  ? {
                      backgroundColor: isStatusError ? "#fdf2f2" : "var(--gold-pale)",
                      borderColor: isStatusError ? "var(--red)" : "var(--gold)",
                      color: isStatusError ? "var(--red)" : "#1b1209",
                    }
                  : undefined
              }
            >
              {statusMessage || ""}
            </div>

            {activeTab === "whatsapp" && (
              <WhatsAppIntakeTab onPublishFromWhatsApp={handlePublishFromWhatsApp} />
            )}

            {activeTab === "article" && (
              <div className="mt-6 space-y-8">
                <form onSubmit={handlePublishArticle} className="font-sans-ui space-y-4 text-sm">
                  {editingArticleId && (
                    <EditModeBanner
                      label={titleEn || "Selected Article"}
                      onCancel={resetArticleForm}
                    />
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                        Headline (English) *
                      </label>
                      <input
                        type="text"
                        required
                        value={titleEn}
                        onChange={(e) => setTitleEn(e.target.value)}
                        className="w-full border bg-transparent px-3 py-2 outline-none"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                        Headline (Thadou-Kuki)
                      </label>
                      <input
                        type="text"
                        value={titleKuki}
                        onChange={(e) => setTitleKuki(e.target.value)}
                        className="w-full border bg-transparent px-3 py-2 outline-none"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-4">
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                        News Section
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as Article["category"])}
                        className="w-full border bg-transparent px-3 py-2 outline-none"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        <option value="editorial">Regional Editorial</option>
                        <option value="breaking">Breaking Wire</option>
                        <option value="human-interest">Human Interest</option>
                        <option value="official">Official Notice</option>
                        <option value="cso-desk">Press Desk</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                        District
                      </label>
                      <select
                        value={district}
                        onChange={(e) => setDistrict(e.target.value as Article["district"])}
                        className="w-full border bg-transparent px-3 py-2 outline-none"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        <option value="churachandpur">Churachandpur</option>
                        <option value="kangpokpi">Kangpokpi</option>
                        <option value="jiribam">Jiribam</option>
                        <option value="chandel">Chandel</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                        Tag (Optional)
                      </label>
                      <select
                        value={csoTag}
                        onChange={(e) => setCsoTag(e.target.value)}
                        className="w-full border bg-transparent px-3 py-2 outline-none"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        <option value="">None</option>
                        <option value="ITLF">ITLF</option>
                        <option value="CoTU">CoTU</option>
                        <option value="KSO">KSO</option>
                        <option value="Kuki Inpi">Kuki Inpi</option>
                      </select>
                    </div>
                    <div className="flex flex-col justify-end gap-1.5 pb-1">
                      <label className="flex items-center gap-2 text-xs font-bold uppercase cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isFeatured}
                          onChange={(e) => setIsFeatured(e.target.checked)}
                        />
                        Lead Hero Story
                      </label>
                      <label className="flex items-center gap-2 text-xs font-bold uppercase cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isBreaking}
                          onChange={(e) => setIsBreaking(e.target.checked)}
                        />
                        Breaking Ticker
                      </label>
                      <label className="flex items-center gap-2 text-xs font-bold uppercase cursor-pointer" style={{ color: "var(--red)" }}>
                        <input
                          type="checkbox"
                          checked={isPremium}
                          onChange={(e) => setIsPremium(e.target.checked)}
                        />
                        Subscriber Only
                      </label>
                    </div>
                  </div>

                  <input
                    type="text"
                    required
                    value={excerptEn}
                    onChange={(e) => setExcerptEn(e.target.value)}
                    placeholder="Excerpt / Deck *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />

                  <input
                    type="text"
                    value={quoteHighlight}
                    onChange={(e) => setQuoteHighlight(e.target.value)}
                    placeholder="Quote Highlight (for WhatsApp Quote Card)"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />

                  <AdminImageField
                    label="Editorial Photo (Optional)"
                    folder="articles"
                    imageUrl={imageUrl}
                    onChangeImageUrl={setImageUrl}
                    showCaptionCredit
                    caption={imageCaption}
                    credit={imageCredit}
                    onChangeCaption={setImageCaption}
                    onChangeCredit={setImageCredit}
                    onStatus={setStatusMessage}
                  />

                  <textarea
                    required
                    rows={6}
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                    placeholder="Full Story Body *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingArticleId ? "Save Article Changes" : "Publish Story"}
                    </button>
                    {editingArticleId && (
                      <button
                        type="button"
                        onClick={resetArticleForm}
                        className="border px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <AdminExistingList
                  heading="Manage All Newsroom Articles"
                  items={managedArticles.map((a) => ({
                    id: a.id,
                    title: a.title_en,
                    subtitle: `${a.author_name || "Editorial Desk"} • ${a.read_minutes} min read`,
                    badges: [
                      a.district,
                      a.category,
                      ...(a.is_featured ? ["Featured"] : []),
                      ...(a.is_breaking ? ["Breaking"] : []),
                      ...(a.is_premium ? ["Subscriber"] : []),
                    ],
                    imageUrl: a.image_url,
                  }))}
                  editingId={editingArticleId}
                  onEdit={startEditArticle}
                  onDelete={(id) => {
                    const target = managedArticles.find((a) => a.id === id);
                    if (editingArticleId === id) resetArticleForm();
                    void handleDeleteCmsItem(
                      "articles",
                      "articles",
                      id,
                      target?.title_en || "Article"
                    );
                  }}
                />
              </div>
            )}

            {activeTab === "sahei" && (
              <div className="mt-6 space-y-6">
                <form onSubmit={handlePublishSahei} className="font-sans-ui space-y-4 text-sm">
                  {editingSaheiId && (
                    <EditModeBanner
                      label={saheiTitle || `Issue #${saheiIssueNumber}`}
                      onCancel={resetSaheiForm}
                    />
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                      Issue Number *
                    </label>
                    <input
                      type="number"
                      required
                      value={saheiIssueNumber}
                      onChange={(e) => setSaheiIssueNumber(Number(e.target.value))}
                      className="w-full border bg-transparent px-3 py-2 outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                      Month / Edition *
                    </label>
                    <input
                      type="text"
                      required
                      value={saheiMonth}
                      onChange={(e) => setSaheiMonth(e.target.value)}
                      className="w-full border bg-transparent px-3 py-2 outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                </div>

                <AdminImageField
                  label="Magazine Cover Image"
                  folder="sahei"
                  imageUrl={saheiCoverUrl}
                  onChangeImageUrl={setSaheiCoverUrl}
                  onStatus={setStatusMessage}
                />

                <input
                  type="text"
                  required
                  value={saheiTitle}
                  onChange={(e) => setSaheiTitle(e.target.value)}
                  placeholder="Sahei Issue Title *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <input
                  type="text"
                  required
                  value={saheiSubtitle}
                  onChange={(e) => setSaheiSubtitle(e.target.value)}
                  placeholder="Subtitle *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <textarea
                  required
                  rows={2}
                  value={saheiNote}
                  onChange={(e) => setSaheiNote(e.target.value)}
                  placeholder="Editor's Note *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <textarea
                  required
                  rows={6}
                  value={saheiBody}
                  onChange={(e) => setSaheiBody(e.target.value)}
                  placeholder="Full Magazine Essay *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingSaheiId ? "Save Sahei Changes" : "Publish Sahei Issue"}
                    </button>
                    {editingSaheiId && (
                      <button
                        type="button"
                        onClick={resetSaheiForm}
                        className="border px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <AdminExistingList
                  heading="Manage Sahei Magazine Issues"
                  items={managedSahei.map((s) => ({
                    id: s.id,
                    title: `Issue #${s.issue_number}: ${s.title_en}`,
                    subtitle: `${s.published_month} • ${s.subtitle_en}`,
                    badges: [s.published_month, ...(s.is_premium ? ["Subscriber Edition"] : [])],
                    imageUrl: s.cover_image_url,
                  }))}
                  editingId={editingSaheiId}
                  onEdit={startEditSahei}
                  onDelete={(id) => {
                    const target = managedSahei.find((s) => s.id === id);
                    if (editingSaheiId === id) resetSaheiForm();
                    void handleDeleteCmsItem(
                      "saheiIssues",
                      "sahei_issues",
                      id,
                      target?.title_en || "Sahei Issue"
                    );
                  }}
                />
              </div>
            )}

            {activeTab === "sports" && (
              <div className="mt-6 space-y-8">
                <div className="grid gap-8 lg:grid-cols-2">
                  <form
                    onSubmit={handlePublishMatch}
                    className="font-sans-ui space-y-3 border p-4 text-sm"
                    style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
                  >
                    <h2 className="font-display text-xl font-black" style={{ color: "var(--ink)" }}>
                      1. {editingMatchId ? "Edit Match Score / Fixture" : "Post Match Score / Fixture"}
                    </h2>
                    {editingMatchId && (
                      <EditModeBanner
                        label={`${matchHome} vs ${matchAway}`}
                        onCancel={resetMatchForm}
                      />
                    )}
                  <div className="grid gap-3 sm:grid-cols-3">
                    <select
                      value={matchSport}
                      onChange={(e) => setMatchSport(e.target.value as SportsMatch["sport"])}
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    >
                      <option value="Football">Football</option>
                      <option value="Archery">Archery</option>
                      <option value="Badminton">Badminton</option>
                      <option value="Athletics">Athletics</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={matchDistrict}
                      onChange={(e) => setMatchDistrict(e.target.value)}
                      placeholder="District *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                    <select
                      value={matchStatus}
                      onChange={(e) => setMatchStatus(e.target.value as SportsMatch["status"])}
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    >
                      <option value="Final">Final</option>
                      <option value="Live">Live</option>
                      <option value="Upcoming">Upcoming</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={matchTournament}
                    onChange={(e) => setMatchTournament(e.target.value)}
                    placeholder="Tournament Name *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="text"
                      required
                      value={matchHome}
                      onChange={(e) => setMatchHome(e.target.value)}
                      placeholder="Home Team *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                    <input
                      type="text"
                      required
                      value={matchAway}
                      onChange={(e) => setMatchAway(e.target.value)}
                      placeholder="Away Team *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                    <input
                      type="text"
                      required
                      value={matchScore}
                      onChange={(e) => setMatchScore(e.target.value)}
                      placeholder="Score / Time *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      value={matchVenue}
                      onChange={(e) => setMatchVenue(e.target.value)}
                      placeholder="Venue *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                    <input
                      type="text"
                      required
                      value={matchDate}
                      onChange={(e) => setMatchDate(e.target.value)}
                      placeholder="Date *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                    <button
                      type="submit"
                      className="w-full py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--ink)" }}
                    >
                      {editingMatchId ? "Save Match Changes" : "Publish Match Result"}
                    </button>
                  </form>

                  <form
                    onSubmit={handlePublishSportsStory}
                    className="font-sans-ui space-y-3 border p-4 text-sm"
                    style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
                  >
                    <h2 className="font-display text-xl font-black" style={{ color: "var(--ink)" }}>
                      2. {editingSpStoryId ? "Edit Sports News Article" : "Post Sports News Article"}
                    </h2>
                    {editingSpStoryId && (
                      <EditModeBanner
                        label={spStoryTitle || "Sports Story"}
                        onCancel={resetSpStoryForm}
                      />
                    )}
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      value={spStorySport}
                      onChange={(e) => setSpStorySport(e.target.value as SportsStory["sport"])}
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    >
                      <option value="Football">Football</option>
                      <option value="Archery">Archery</option>
                      <option value="Badminton">Badminton</option>
                      <option value="Athletics">Athletics</option>
                    </select>
                    <input
                      type="text"
                      required
                      value={spStoryDistrict}
                      onChange={(e) => setSpStoryDistrict(e.target.value)}
                      placeholder="District *"
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                  <input
                    type="text"
                    required
                    value={spStoryTitle}
                    onChange={(e) => setSpStoryTitle(e.target.value)}
                    placeholder="Sports Headline *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={spStoryExcerpt}
                    onChange={(e) => setSpStoryExcerpt(e.target.value)}
                    placeholder="Short Summary *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <textarea
                    required
                    rows={4}
                    value={spStoryBody}
                    onChange={(e) => setSpStoryBody(e.target.value)}
                    placeholder="Full Sports Report *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <AdminImageField
                    label="Sports Match / Story Photo (Optional)"
                    folder="sports"
                    imageUrl={spStoryImage}
                    onChangeImageUrl={setSpStoryImage}
                    onStatus={setStatusMessage}
                  />
                    <button
                      type="submit"
                      className="w-full py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingSpStoryId ? "Save Sports Article Changes" : "Publish Sports Article"}
                    </button>
                  </form>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                  <AdminExistingList
                    heading="Manage Match Fixtures & Results"
                    items={managedMatches.map((m) => ({
                      id: m.id,
                      title: `${m.home_team} vs ${m.away_team} (${m.score})`,
                      subtitle: `${m.tournament} • ${m.venue}`,
                      badges: [m.sport, m.status, m.district],
                    }))}
                    editingId={editingMatchId}
                    onEdit={startEditMatch}
                    onDelete={(id) => {
                      const target = managedMatches.find((m) => m.id === id);
                      if (editingMatchId === id) resetMatchForm();
                      void handleDeleteCmsItem(
                        "sportsMatches",
                        "sports_matches",
                        id,
                        target ? `${target.home_team} vs ${target.away_team}` : "Match"
                      );
                    }}
                  />

                  <AdminExistingList
                    heading="Manage Sports Reports"
                    items={managedSpStories.map((s) => ({
                      id: s.id,
                      title: s.title_en,
                      subtitle: `${s.author} • ${s.published_at}`,
                      badges: [s.sport, s.district],
                      imageUrl: s.image_url,
                    }))}
                    editingId={editingSpStoryId}
                    onEdit={startEditSpStory}
                    onDelete={(id) => {
                      const target = managedSpStories.find((s) => s.id === id);
                      if (editingSpStoryId === id) resetSpStoryForm();
                      void handleDeleteCmsItem(
                        "sportsStories",
                        "sports_stories",
                        id,
                        target?.title_en || "Sports Story"
                      );
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === "jobs" && (
              <div className="mt-6 space-y-6">
                <form onSubmit={handlePublishJob} className="font-sans-ui space-y-4 text-sm">
                  {editingJobId && (
                    <EditModeBanner
                      label={jobTitle || "Job Listing"}
                      onCancel={resetJobForm}
                    />
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="Job Title *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={jobEmployer}
                    onChange={(e) => setJobEmployer(e.target.value)}
                    placeholder="Employer / Organization *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <select
                    value={jobDistrict}
                    onChange={(e) => setJobDistrict(e.target.value as LocalJob["district"])}
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <option value="Churachandpur">Churachandpur</option>
                    <option value="Kangpokpi">Kangpokpi</option>
                    <option value="Jiribam">Jiribam</option>
                    <option value="Chandel">Chandel</option>
                  </select>
                  <select
                    value={jobSector}
                    onChange={(e) => setJobSector(e.target.value as LocalJob["sector"])}
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <option value="Education">Education</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Technical & Solar">Technical &amp; Solar</option>
                    <option value="Community & NGO">Community &amp; NGO</option>
                    <option value="Transport & Trade">Transport &amp; Trade</option>
                  </select>
                  <select
                    value={jobType}
                    onChange={(e) => setJobType(e.target.value as LocalJob["job_type"])}
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <option value="Full-Time">Full-Time</option>
                    <option value="Part-Time">Part-Time</option>
                    <option value="Contract">Contract</option>
                    <option value="Apprenticeship">Apprenticeship</option>
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <input
                    type="text"
                    required
                    value={jobSalary}
                    onChange={(e) => setJobSalary(e.target.value)}
                    placeholder="Salary (e.g. ₹18,000 / mo) *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={jobDeadline}
                    onChange={(e) => setJobDeadline(e.target.value)}
                    placeholder="Deadline (e.g. Dec 25, 2026) *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={jobQualification}
                    onChange={(e) => setJobQualification(e.target.value)}
                    placeholder="Qualification *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                </div>

                <textarea
                  required
                  rows={3}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Role Description *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <input
                  type="text"
                  required
                  value={jobContact}
                  onChange={(e) => setJobContact(e.target.value)}
                  placeholder="How to Apply / Contact Details *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <AdminImageField
                  label="Employer Banner / Job Poster (Optional)"
                  folder="jobs"
                  imageUrl={jobImage}
                  onChangeImageUrl={setJobImage}
                  onStatus={setStatusMessage}
                />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingJobId ? "Save Job Changes" : "Publish Job Listing"}
                    </button>
                    {editingJobId && (
                      <button
                        type="button"
                        onClick={resetJobForm}
                        className="border px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <AdminExistingList
                  heading="Manage Local Jobs"
                  items={managedJobs.map((j) => ({
                    id: j.id,
                    title: `${j.title_en} — ${j.employer}`,
                    subtitle: `${j.salary_text} • Deadline: ${j.deadline}`,
                    badges: [j.district, j.sector, j.job_type],
                    imageUrl: j.image_url,
                  }))}
                  editingId={editingJobId}
                  onEdit={startEditJob}
                  onDelete={(id) => {
                    const target = managedJobs.find((j) => j.id === id);
                    if (editingJobId === id) resetJobForm();
                    void handleDeleteCmsItem("jobs", "local_jobs", id, target?.title_en || "Job");
                  }}
                />
              </div>
            )}

            {activeTab === "schemes" && (
              <div className="mt-6 space-y-8">
                <div className="grid gap-8 lg:grid-cols-2">
                  <form
                    onSubmit={handlePublishScheme}
                    className="font-sans-ui space-y-3 border p-4 text-sm"
                    style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
                  >
                    <h2 className="font-display text-xl font-black" style={{ color: "var(--ink)" }}>
                      1. {editingSchemeId ? "Edit Welfare Scheme" : "Add Government Welfare Scheme"}
                    </h2>
                    {editingSchemeId && (
                      <EditModeBanner
                        label={schemeTitle || "Scheme"}
                        onCancel={resetSchemeForm}
                      />
                    )}
                  <input
                    type="text"
                    required
                    value={schemeTitle}
                    onChange={(e) => setSchemeTitle(e.target.value)}
                    placeholder="Scheme Title *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <select
                      value={schemeLevel}
                      onChange={(e) => setSchemeLevel(e.target.value as GovtScheme["level"])}
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    >
                      <option value="Manipur State">Manipur State</option>
                      <option value="Central / All-India">Central / All-India</option>
                    </select>
                    <select
                      value={schemeCat}
                      onChange={(e) => setSchemeCat(e.target.value as GovtScheme["category"])}
                      className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    >
                      <option value="Students & Youth">Students &amp; Youth</option>
                      <option value="Farmers & Livelihood">Farmers &amp; Livelihood</option>
                      <option value="Health & Women">Health &amp; Women</option>
                      <option value="Social Welfare">Social Welfare</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    required
                    value={schemeDept}
                    onChange={(e) => setSchemeDept(e.target.value)}
                    placeholder="Department / Ministry *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={schemeBenefit}
                    onChange={(e) => setSchemeBenefit(e.target.value)}
                    placeholder="Benefit Summary *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={schemeEligibility}
                    onChange={(e) => setSchemeEligibility(e.target.value)}
                    placeholder="Eligibility Criteria *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={schemeDocs}
                    onChange={(e) => setSchemeDocs(e.target.value)}
                    placeholder="Required Documents *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="url"
                    required
                    value={schemeUrl}
                    onChange={(e) => setSchemeUrl(e.target.value)}
                    placeholder="Official URL (e.g. https://www.myscheme.gov.in) *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <AdminImageField
                    label="Scheme Banner / Notice Graphic (Optional)"
                    folder="schemes"
                    imageUrl={schemeImage}
                    onChangeImageUrl={setSchemeImage}
                    onStatus={setStatusMessage}
                  />
                    <button
                      type="submit"
                      className="w-full py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingSchemeId ? "Save Scheme Changes" : "Publish Welfare Scheme"}
                    </button>
                  </form>

                  <form
                    onSubmit={handlePublishPortal}
                    className="font-sans-ui space-y-3 border p-4 text-sm"
                    style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
                  >
                    <h2 className="font-display text-xl font-black" style={{ color: "var(--ink)" }}>
                      2. {editingPortalId ? "Edit Recruitment Portal" : "Add Official Recruitment Portal"}
                    </h2>
                    {editingPortalId && (
                      <EditModeBanner
                        label={portalName || "Portal"}
                        onCancel={resetPortalForm}
                      />
                    )}
                  <input
                    type="text"
                    required
                    value={portalName}
                    onChange={(e) => setPortalName(e.target.value)}
                    placeholder="Commission / Board Name *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <select
                    value={portalScope}
                    onChange={(e) =>
                      setPortalScope(e.target.value as GovtRecruitmentPortal["scope"])
                    }
                    className="w-full border bg-transparent px-2.5 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <option value="Manipur State">Manipur State</option>
                    <option value="All-India / Central">All-India / Central</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={portalSector}
                    onChange={(e) => setPortalSector(e.target.value)}
                    placeholder="Sector (e.g. Health, Police, Civil Services) *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <textarea
                    required
                    rows={3}
                    value={portalPosts}
                    onChange={(e) => setPortalPosts(e.target.value)}
                    placeholder="Post Openings Covered *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="url"
                    required
                    value={portalUrl}
                    onChange={(e) => setPortalUrl(e.target.value)}
                    placeholder="Official .gov.in / .nic.in URL *"
                    className="w-full border bg-transparent px-3 py-2 text-xs outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                    <button
                      type="submit"
                      className="w-full py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--ink)" }}
                    >
                      {editingPortalId ? "Save Portal Changes" : "Add Recruitment Portal"}
                    </button>
                  </form>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                  <AdminExistingList
                    heading="Manage Welfare Schemes"
                    items={managedSchemes.map((s) => ({
                      id: s.id,
                      title: s.title_en,
                      subtitle: `${s.department} • ${s.benefit_summary}`,
                      badges: [s.level, s.category],
                      imageUrl: s.image_url,
                    }))}
                    editingId={editingSchemeId}
                    onEdit={startEditScheme}
                    onDelete={(id) => {
                      const target = managedSchemes.find((s) => s.id === id);
                      if (editingSchemeId === id) resetSchemeForm();
                      void handleDeleteCmsItem(
                        "schemes",
                        "govt_schemes",
                        id,
                        target?.title_en || "Scheme"
                      );
                    }}
                  />

                  <AdminExistingList
                    heading="Manage Recruitment Portals"
                    items={managedPortals.map((p) => ({
                      id: p.id,
                      title: p.name,
                      subtitle: `${p.domain_label} • ${p.posts_covered}`,
                      badges: [p.scope, p.sector],
                    }))}
                    editingId={editingPortalId}
                    onEdit={startEditPortal}
                    onDelete={(id) => {
                      const target = managedPortals.find((p) => p.id === id);
                      if (editingPortalId === id) resetPortalForm();
                      void handleDeleteCmsItem(
                        "portals",
                        "govt_recruitment_portals",
                        id,
                        target?.name || "Portal"
                      );
                    }}
                  />
                </div>
              </div>
            )}

            {activeTab === "weather" && (
              <div className="mt-6 space-y-6">
                <form onSubmit={handlePublishWeather} className="font-sans-ui space-y-4 text-sm">
                  {editingWxId && (
                    <EditModeBanner
                      label={`${capitalize(wxDistrict)} — ${wxCondition}`}
                      onCancel={resetWeatherForm}
                    />
                  )}
                  <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                      District Station
                    </label>
                    <select
                      value={wxDistrict}
                      onChange={(e) =>
                        setWxDistrict(e.target.value as WeatherAdvisory["district_slug"])
                      }
                      className="w-full border bg-transparent px-3 py-2 outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    >
                      <option value="churachandpur">Churachandpur (Lamka)</option>
                      <option value="kangpokpi">Kangpokpi (Sadar Hills)</option>
                      <option value="jiribam">Jiribam (Foothills)</option>
                      <option value="chandel">Chandel (Border Ridges)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                      Condition Label *
                    </label>
                    <input
                      type="text"
                      required
                      value={wxCondition}
                      onChange={(e) => setWxCondition(e.target.value)}
                      className="w-full border bg-transparent px-3 py-2 outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                      Temp Override (°C)
                    </label>
                    <input
                      type="number"
                      value={wxTemp}
                      onChange={(e) => setWxTemp(e.target.value)}
                      className="w-full border bg-transparent px-3 py-2 outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                </div>

                <textarea
                  required
                  rows={2}
                  value={wxHighway}
                  onChange={(e) => setWxHighway(e.target.value)}
                  placeholder="Highway & Visibility Advisory (e.g. NH-2 fog advisory until 8 AM) *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <textarea
                  required
                  rows={2}
                  value={wxFarm}
                  onChange={(e) => setWxFarm(e.target.value)}
                  placeholder="Hill Farmer & Solar Tip *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <AdminImageField
                  label="District Weather / Highway Photo (Optional)"
                  folder="weather"
                  imageUrl={wxImage}
                  onChangeImageUrl={setWxImage}
                  onStatus={setStatusMessage}
                />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingWxId
                        ? "Save Weather Changes"
                        : "Update District Weather Advisory"}
                    </button>
                    {editingWxId && (
                      <button
                        type="button"
                        onClick={resetWeatherForm}
                        className="border px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <AdminExistingList
                  heading="Manage District Weather Advisories"
                  items={managedWeather.map((w) => ({
                    id: w.id,
                    title: `${capitalize(w.district_slug)} — ${w.condition}`,
                    subtitle: w.highway_advisory,
                    badges: [
                      w.district_slug,
                      ...(w.temp_c !== undefined && w.temp_c !== null ? [`${w.temp_c}°C`] : []),
                    ],
                    imageUrl: w.image_url,
                  }))}
                  editingId={editingWxId}
                  onEdit={startEditWeather}
                  onDelete={(id) => {
                    const target = managedWeather.find((w) => w.id === id);
                    if (editingWxId === id) resetWeatherForm();
                    void handleDeleteCmsItem(
                      "weatherAdvisories",
                      "weather_advisories",
                      id,
                      target ? `${capitalize(target.district_slug)} Advisory` : "Weather Advisory"
                    );
                  }}
                />
              </div>
            )}

            {activeTab === "ads" && (
              <div className="mt-6 space-y-6">
                <form onSubmit={handlePublishAd} className="font-sans-ui space-y-4 text-sm">
                  {editingAdId && (
                    <EditModeBanner
                      label={adBusiness || adHeadline || "Local Ad"}
                      onCancel={resetAdForm}
                    />
                  )}
                  <div className="grid gap-4 sm:grid-cols-4">
                  <select
                    value={adSlot}
                    onChange={(e) => setAdSlot(e.target.value as LocalAd["slot"])}
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  >
                    <option value="leaderboard">Section 1: Top Banner</option>
                    <option value="classifieds">Section 2: Classifieds Grid</option>
                    <option value="showcase">Section 3: Partner Showcase</option>
                  </select>
                  <input
                    type="text"
                    required
                    value={adBusiness}
                    onChange={(e) => setAdBusiness(e.target.value)}
                    placeholder="Business Name *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={adDistrict}
                    onChange={(e) => setAdDistrict(e.target.value)}
                    placeholder="District *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                  <input
                    type="text"
                    required
                    value={adCategory}
                    onChange={(e) => setAdCategory(e.target.value)}
                    placeholder="Category *"
                    className="w-full border bg-transparent px-3 py-2 outline-none"
                    style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                  />
                </div>

                <input
                  type="text"
                  required
                  value={adHeadline}
                  onChange={(e) => setAdHeadline(e.target.value)}
                  placeholder="Ad Headline *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <textarea
                  required
                  rows={3}
                  value={adDescription}
                  onChange={(e) => setAdDescription(e.target.value)}
                  placeholder="Ad Description *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <input
                  type="text"
                  required
                  value={adContact}
                  onChange={(e) => setAdContact(e.target.value)}
                  placeholder="Location / Phone Contact *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <AdminImageField
                  label="Ad Banner / Business Photo (Optional)"
                  folder="ads"
                  imageUrl={adImage}
                  onChangeImageUrl={setAdImage}
                  onStatus={setStatusMessage}
                />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--ink)" }}
                    >
                      {editingAdId ? "Save Ad Changes" : "Publish Local Ad"}
                    </button>
                    {editingAdId && (
                      <button
                        type="button"
                        onClick={resetAdForm}
                        className="border px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <AdminExistingList
                  heading="Manage Active Local Ads"
                  items={managedAds.map((a) => ({
                    id: a.id,
                    title: `${a.business_name} — ${a.headline}`,
                    subtitle: `${a.contact_text} • ${a.description}`,
                    badges: [a.slot, a.district, a.category],
                    imageUrl: a.image_url,
                  }))}
                  editingId={editingAdId}
                  onEdit={startEditAd}
                  onDelete={(id) => {
                    const target = managedAds.find((a) => a.id === id);
                    if (editingAdId === id) resetAdForm();
                    void handleDeleteCmsItem(
                      "localAds",
                      "local_ads",
                      id,
                      target?.business_name || "Local Ad"
                    );
                  }}
                />
              </div>
            )}

            {activeTab === "audio" && (
              <div className="mt-6 space-y-6">
                <form onSubmit={handlePublishAudio} className="font-sans-ui space-y-4 text-sm">
                  {editingAudioId && (
                    <EditModeBanner
                      label={audioTitleEn || "Audio Briefing"}
                      onCancel={resetAudioForm}
                    />
                  )}
                  <input
                  type="text"
                  required
                  value={audioTitleEn}
                  onChange={(e) => setAudioTitleEn(e.target.value)}
                  placeholder="Briefing Title (e.g. Daily Hill Briefing — Dec 8) *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <textarea
                  required
                  rows={3}
                  value={audioSummaryEn}
                  onChange={(e) => setAudioSummaryEn(e.target.value)}
                  placeholder="2-Minute Spoken Summary Script / Description *"
                  className="w-full border bg-transparent px-3 py-2 outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2 border p-3" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
                    <div className="flex items-center justify-between text-xs font-bold uppercase">
                      <span>English Audio (MP3/M4A)</span>
                      <label className="cursor-pointer border px-2 py-1 text-[10px]" style={{ borderColor: "var(--gold)" }}>
                        {uploadingAudio ? "Uploading..." : "Upload Audio"}
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => handleAudioUpload(e, "en")}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <input
                      type="url"
                      value={audioUrlEn}
                      onChange={(e) => setAudioUrlEn(e.target.value)}
                      placeholder="Or paste English audio URL"
                      className="w-full border bg-transparent px-3 py-1.5 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>

                  <div className="space-y-2 border p-3" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
                    <div className="flex items-center justify-between text-xs font-bold uppercase">
                      <span>Thadou-Kuki Audio (MP3/M4A)</span>
                      <label className="cursor-pointer border px-2 py-1 text-[10px]" style={{ borderColor: "var(--gold)" }}>
                        {uploadingAudio ? "Uploading..." : "Upload Audio"}
                        <input
                          type="file"
                          accept="audio/*"
                          onChange={(e) => handleAudioUpload(e, "kuki")}
                          className="hidden"
                        />
                      </label>
                    </div>
                    <input
                      type="url"
                      value={audioUrlKuki}
                      onChange={(e) => setAudioUrlKuki(e.target.value)}
                      placeholder="Or paste Kuki audio URL"
                      className="w-full border bg-transparent px-3 py-1.5 text-xs outline-none"
                      style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                    />
                  </div>
                </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="px-6 py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
                      style={{ backgroundColor: "var(--red)" }}
                    >
                      {editingAudioId ? "Save Audio Changes" : "Publish Audio Briefing"}
                    </button>
                    {editingAudioId && (
                      <button
                        type="button"
                        onClick={resetAudioForm}
                        className="border px-4 py-2.5 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>
                </form>

                <AdminExistingList
                  heading="Manage Audio Briefings"
                  items={managedAudio.map((au) => ({
                    id: au.id,
                    title: au.title_en,
                    subtitle: `${au.published_date} • ${au.summary_en}`,
                    badges: [au.is_active ? "Active" : "Archived"],
                  }))}
                  editingId={editingAudioId}
                  onEdit={startEditAudio}
                  onDelete={(id) => {
                    const target = managedAudio.find((au) => au.id === id);
                    if (editingAudioId === id) resetAudioForm();
                    void handleDeleteCmsItem(
                      "audioBriefings",
                      "audio_briefings",
                      id,
                      target?.title_en || "Audio Briefing"
                    );
                  }}
                />
              </div>
            )}

            {activeTab === "subscriptions" && (
              <div className="mt-6 space-y-4">
                <div
                  className="font-sans-ui border p-4 text-xs"
                  style={{ backgroundColor: "var(--paper)", borderColor: "var(--gold)", color: "var(--ink)" }}
                >
                  <strong>Plans Active:</strong> ₹60/month • ₹120/quarter (1-month exempt) • 1-Month Free Exemption Pass
                </div>

                {subscriptions.map((sub) => (
                  <div
                    key={sub.id}
                    className="border p-4"
                    style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
                  >
                    <div className="font-sans-ui flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-bold uppercase" style={{ color: "var(--red)" }}>
                        {sub.plan_type.replace(/_/g, " ")} • ₹{sub.amount_inr}
                      </span>
                      <span
                        className="px-2 py-0.5 text-[10px] font-bold uppercase"
                        style={{ backgroundColor: "var(--gold-pale)", color: "#1b1209" }}
                      >
                        {sub.status}
                      </span>
                    </div>
                    <h3 className="font-display mt-1 text-lg font-bold" style={{ color: "var(--ink)" }}>
                      {sub.subscriber_name}
                    </h3>
                    <p className="font-sans-ui mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      Contact: {sub.contact} {sub.payment_ref ? `• Ref: ${sub.payment_ref}` : ""} • Expires{" "}
                      {new Date(sub.expires_at).toLocaleDateString("en-IN")}
                    </p>

                    <div className="font-sans-ui mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateSubscriptionStatus(sub.id, "active")}
                        className="inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--gold)", color: "var(--ink)" }}
                      >
                        <Check className="h-3.5 w-3.5" />
                        Verify Active
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSubscriptionStatus(sub.id, "grace_exemption")}
                        className="inline-flex items-center gap-1 border px-2.5 py-1 text-xs font-bold uppercase cursor-pointer"
                        style={{ borderColor: "var(--border-dark)", color: "var(--ink-light)" }}
                      >
                        Grant 1-Month Exemption
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
        </div>
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
