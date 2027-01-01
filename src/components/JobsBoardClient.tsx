"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Search,
  X,
} from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { LocalAdsSection } from "@/components/LocalAdsSection";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { pickLang } from "@/data/seed";
import { getSupabaseClient } from "@/lib/supabase";
import { mergeCmsList, readLocalCms } from "@/lib/localCmsStore";
import type { LocalAd, LocalJob } from "@/types/news";

const DISTRICTS = ["All", "Churachandpur", "Kangpokpi", "Jiribam", "Chandel"] as const;
const TYPES = ["All", "Full-Time", "Part-Time", "Contract"] as const;

interface JobsBoardClientProps {
  initialJobs: LocalJob[];
  localAds: LocalAd[];
}

export function JobsBoardClient({ initialJobs, localAds }: JobsBoardClientProps) {
  const { lang, showToast } = useNewsPreferences();
  const [districtFilter, setDistrictFilter] = useState<(typeof DISTRICTS)[number]>("All");
  const [typeFilter, setTypeFilter] = useState<(typeof TYPES)[number]>("All");
  const [query, setQuery] = useState("");
  const [selectedJob, setSelectedJob] = useState<LocalJob | null>(null);
  const [applicantName, setApplicantName] = useState("");
  const [applicantPhone, setApplicantPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [applied, setApplied] = useState(false);
  const [localCms, setLocalCms] = useState(() => readLocalCms());

  useEffect(() => {
    setLocalCms(readLocalCms());
  }, []);

  const allJobs = useMemo(() => mergeCmsList("jobs", initialJobs, localCms), [localCms, initialJobs]);
  const allAds = useMemo(() => mergeCmsList("localAds", localAds, localCms), [localCms, localAds]);

  const filteredJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allJobs.filter((j) => {
      const matchDist = districtFilter === "All" || j.district === districtFilter;
      const matchType = typeFilter === "All" || j.job_type === typeFilter;
      const matchQuery =
        !q ||
        j.title_en.toLowerCase().includes(q) ||
        j.employer.toLowerCase().includes(q) ||
        j.sector.toLowerCase().includes(q) ||
        j.district.toLowerCase().includes(q);
      return matchDist && matchType && matchQuery;
    });
  }, [allJobs, districtFilter, typeFilter, query]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setSubmitting(true);

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("job_applications").insert({
        job_id: selectedJob.id,
        job_title: selectedJob.title_en,
        applicant_name: applicantName.trim(),
        applicant_phone: applicantPhone.trim(),
      });
    }

    setSubmitting(false);
    setApplied(true);
    showToast("Application recorded! Follow up via the employer contact.");
  };

  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main className="mx-auto max-w-6xl space-y-7 px-4 py-6 md:px-6 md:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="font-sans-ui inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
            style={{ color: "var(--ink)" }}
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Front Page
          </Link>

          <Link
            href="/schemes"
            className="font-sans-ui inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold tracking-wider uppercase text-white"
            style={{ backgroundColor: "var(--red)" }}
          >
            Looking for Govt Post Openings? Visit Govt Schemes &amp; Portals
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Jobs Board Header & Filter Controls */}
        <section
          className="border-2 p-1.5 shadow-md"
          style={{ backgroundColor: "#21150b", borderColor: "var(--gold)" }}
        >
          <div className="border p-6 sm:p-8" style={{ borderColor: "rgba(229,184,92,0.4)" }}>
            <span
              className="font-sans-ui inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
              style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
            >
              <Briefcase className="h-3.5 w-3.5" />
              Thinglhang Local Opportunities
            </span>
            <h1 className="font-display mt-3 text-3xl font-black text-[#faf3e6] sm:text-4xl">
              Hills Job Board &amp; Community Openings
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#dec9a8]">
              Verified local openings across schools, clinics, solar services, NGOs, and regional
              transport in Churachandpur, Kangpokpi, Jiribam, and Chandel.
            </p>

            {/* Search & Filters */}
            <div className="font-sans-ui mt-5 space-y-3">
              <div className="flex items-center border border-[#e5b85c]/40 bg-[#170e07] px-3">
                <Search className="h-4 w-4 shrink-0 text-[#e5b85c]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search role, employer, or sector (e.g., Teacher, Nurse, Solar)..."
                  className="w-full bg-transparent px-3 py-2.5 text-xs text-[#faf3e6] placeholder:text-[#bfa682] outline-none sm:text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {DISTRICTS.map((d) => {
                    const active = districtFilter === d;
                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDistrictFilter(d)}
                        className="rounded-sm border px-2.5 py-1 text-[11px] font-bold uppercase cursor-pointer"
                        style={{
                          backgroundColor: active ? "#e5b85c" : "transparent",
                          borderColor: "#e5b85c",
                          color: active ? "#1b1209" : "#faf3e6",
                        }}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {TYPES.map((tp) => {
                    const active = typeFilter === tp;
                    return (
                      <button
                        key={tp}
                        type="button"
                        onClick={() => setTypeFilter(tp)}
                        className="rounded-sm border px-2.5 py-1 text-[11px] font-bold uppercase cursor-pointer"
                        style={{
                          backgroundColor: active ? "var(--red)" : "transparent",
                          borderColor: active ? "var(--red)" : "rgba(229,184,92,0.4)",
                          color: "#faf3e6",
                        }}
                      >
                        {tp}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Job Cards Grid */}
        {filteredJobs.length === 0 ? (
          <div
            className="border p-8 text-center text-sm"
            style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
          >
            No local job listings match your current filter.
          </div>
        ) : (
          <section className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {filteredJobs.map((job) => (
              <article
                key={job.id}
                className="flex h-full flex-col justify-between border p-5 transition-shadow hover:shadow-md"
                style={{ backgroundColor: "var(--cream)", borderColor: "var(--border-dark)" }}
              >
                <div>
                  {job.image_url && (
                    <div className="mb-3 aspect-[16/9] w-full overflow-hidden border" style={{ borderColor: "var(--border)" }}>
                      <img
                        src={job.image_url}
                        alt={pickLang(lang, job.title_en, job.title_kuki)}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="font-sans-ui flex items-center justify-between gap-2 text-[11px] font-bold uppercase">
                    <span className="inline-flex items-center gap-1" style={{ color: "var(--red)" }}>
                      <MapPin className="h-3.5 w-3.5" />
                      {job.district}
                    </span>
                    <span
                      className="px-2 py-0.5 text-[10px]"
                      style={{ backgroundColor: "var(--gold-pale)", color: "#1b1209" }}
                    >
                      {job.job_type}
                    </span>
                  </div>

                  <h2 className="font-display mt-2.5 text-xl leading-snug font-black" style={{ color: "var(--ink)" }}>
                    {pickLang(lang, job.title_en, job.title_kuki)}
                  </h2>

                  <p className="font-sans-ui mt-1 flex items-center gap-1.5 text-xs font-bold" style={{ color: "var(--muted)" }}>
                    <Building2 className="h-3.5 w-3.5" />
                    {job.employer} • {job.sector}
                  </p>

                  <p className="font-sans-ui mt-2 text-sm font-bold" style={{ color: "var(--red)" }}>
                    {job.salary_text}
                  </p>

                  <p className="mt-2 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                    {job.description}
                  </p>

                  <p className="font-sans-ui mt-2.5 text-[11px]" style={{ color: "var(--muted)" }}>
                    <strong>Qualification:</strong> {job.qualification}
                  </p>
                </div>

                <div
                  className="font-sans-ui mt-4 flex items-center justify-between gap-2 border-t pt-3 text-xs"
                  style={{ borderColor: "var(--border)" }}
                >
                  <span className="inline-flex items-center gap-1 text-[11px]" style={{ color: "var(--muted)" }}>
                    <Calendar className="h-3.5 w-3.5" />
                    Due {job.deadline}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedJob(job);
                      setApplied(false);
                    }}
                    className="px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase text-white cursor-pointer"
                    style={{ backgroundColor: "var(--ink)" }}
                  >
                    Apply / Contact
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* Ad Section inside Jobs */}
        <LocalAdsSection ads={allAds} variant="classifieds" />
      </main>

      {/* Apply / Employer Contact Modal */}
      {selectedJob && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedJob(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="job-modal-title"
            className="overscroll-contain relative max-h-[90dvh] w-full max-w-lg overflow-y-auto border-t-4 p-6"
            style={{ backgroundColor: "var(--cream)", borderColor: "var(--red)" }}
          >
            <button
              type="button"
              onClick={() => setSelectedJob(null)}
              aria-label="Close job application dialog"
              className="absolute top-3 right-3 p-1.5 cursor-pointer"
              style={{ color: "var(--ink)" }}
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <span className="font-sans-ui text-[11px] font-bold uppercase" style={{ color: "var(--red)" }}>
              {selectedJob.district} • {selectedJob.job_type}
            </span>
            <h2 id="job-modal-title" className="font-display mt-1 pr-8 text-2xl font-black" style={{ color: "var(--ink)" }}>
              {selectedJob.title_en}
            </h2>
            <p className="font-sans-ui mt-1 text-xs font-semibold" style={{ color: "var(--muted)" }}>
              {selectedJob.employer} • {selectedJob.salary_text}
            </p>

            <div
              className="font-sans-ui mt-4 border p-3.5 text-xs"
              style={{ backgroundColor: "var(--paper)", borderColor: "var(--gold)", color: "var(--ink)" }}
            >
              <strong>Direct Employer Contact:</strong>
              <p className="mt-1 font-bold" style={{ color: "var(--red)" }}>
                {selectedJob.apply_contact}
              </p>
            </div>

            {applied ? (
              <div className="mt-4 border p-4 text-center" style={{ backgroundColor: "var(--paper)", borderColor: "var(--gold)" }}>
                <CheckCircle2 className="mx-auto h-7 w-7" style={{ color: "var(--red)" }} />
                <p className="font-sans-ui mt-2 text-xs font-semibold" style={{ color: "var(--ink)" }}>
                  Interest logged for {applicantName}! Please reach out directly via the employer
                  contact above with your CV/bio-data.
                </p>
              </div>
            ) : (
              <form onSubmit={handleApply} className="font-sans-ui mt-4 space-y-3 text-xs">
                <p className="font-bold uppercase" style={{ color: "var(--muted)" }}>
                  Quick Interest Slip
                </p>
                <input
                  type="text"
                  required
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder="Your Full Name *"
                  className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />
                <input
                  type="text"
                  required
                  value={applicantPhone}
                  onChange={(e) => setApplicantPhone(e.target.value)}
                  placeholder="Your Phone / WhatsApp *"
                  className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border-dark)", color: "var(--ink)" }}
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 text-xs font-bold tracking-widest uppercase text-white cursor-pointer disabled:opacity-60"
                  style={{ backgroundColor: "var(--red)" }}
                >
                  {submitting ? "Submitting..." : "Save & Proceed to Contact"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
