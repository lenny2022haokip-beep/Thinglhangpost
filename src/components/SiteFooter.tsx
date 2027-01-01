"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUp, BookOpen, CheckCircle2, Mail } from "lucide-react";
import { getSupabaseClient } from "@/lib/supabase";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) return;
    setSubmitting(true);
    setErrorMsg(null);

    try {
      const supabase = getSupabaseClient();
      if (supabase) {
        const { error } = await supabase
          .from("newsletter_subscribers")
          .upsert({ email: cleanEmail }, { onConflict: "email" });
        if (error) {
          setErrorMsg("Unable to save your email. Check your connection and try again.");
          setSubmitting(false);
          return;
        }
      }

      setSubscribed(true);
      setEmail("");
    } catch {
      setErrorMsg("Unable to subscribe right now. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <footer
        className="font-sans-ui mt-12 border-t-4 text-[#f5ecdb]"
        style={{ backgroundColor: "var(--nav-bg)", borderColor: "var(--gold)" }}
      >
        <div className="mx-auto max-w-6xl px-4 py-10 pb-24 md:px-6 md:pb-12">
          <div className="grid grid-cols-1 gap-8 border-b border-[#e5b85c]/25 pb-8 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand & Mission */}
            <div className="lg:col-span-4">
              <Link href="/" className="inline-block">
                <h2 className="font-display text-2xl font-black text-[#faf3e6]">
                  Thinglhang <span style={{ color: "#e5b85c" }}>Post</span>
                </h2>
              </Link>
              <p className="mt-2 text-xs leading-relaxed text-[#dec9a8]">
                From the Hills, For the Hills. Independent, verified regional journalism and Sahei
                Local Magazine serving Churachandpur, Kangpokpi, Jiribam, and Chandel.
              </p>

              {/* Morning Brief Newsletter */}
              <div className="mt-5">
                <p className="text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                  Morning Hills Digest (Free)
                </p>
                {subscribed ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#86efac]" role="status">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Subscribed to the morning hill briefing.
                  </p>
                ) : (
                  <form onSubmit={handleNewsletter} className="mt-2">
                    <div className="flex">
                      <label htmlFor="footer-newsletter-email" className="sr-only">
                        Email address for morning hills digest
                      </label>
                      <div className="flex min-w-0 flex-1 items-center border border-[#e5b85c]/40 bg-[#170e07] px-2.5">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#e5b85c]" aria-hidden="true" />
                        <input
                          id="footer-newsletter-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (errorMsg) setErrorMsg(null);
                          }}
                          placeholder="name@example.com"
                          aria-invalid={errorMsg ? "true" : undefined}
                          aria-describedby={errorMsg ? "footer-newsletter-error" : undefined}
                          className="w-full min-w-0 bg-transparent px-2 py-2 text-base text-[#faf3e6] placeholder:text-[#bfa682] outline-none sm:text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="shrink-0 px-3.5 py-2 text-xs font-bold tracking-wider uppercase cursor-pointer disabled:opacity-60"
                        style={{ backgroundColor: "#e5b85c", color: "#1b1209" }}
                      >
                        {submitting ? "Saving…" : "Join"}
                      </button>
                    </div>
                    {errorMsg && (
                      <p
                        id="footer-newsletter-error"
                        role="alert"
                        className="mt-1.5 text-xs text-[#fca5a5]"
                      >
                        {errorMsg}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>

            {/* Publication Sections */}
            <div className="lg:col-span-3">
              <h3 className="text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                Publication
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#dec9a8]">
                <li>
                  <Link href="/" className="hover:text-[#e5b85c] hover:underline">
                    Front Page Dispatches
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sahei"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#faf3e6] hover:text-[#e5b85c] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#e5b85c]" />
                    Sahei Local Magazine
                  </Link>
                </li>
                <li>
                  <Link href="/sports" className="hover:text-[#e5b85c] hover:underline">
                    Hills Sports Desk
                  </Link>
                </li>
                <li>
                  <Link href="/jobs" className="hover:text-[#e5b85c] hover:underline">
                    Local Jobs &amp; Opportunities
                  </Link>
                </li>
                <li>
                  <Link href="/schemes" className="hover:text-[#e5b85c] hover:underline">
                    Govt Schemes &amp; Manipur Post Openings
                  </Link>
                </li>
                <li>
                  <Link href="/weather" className="hover:text-[#e5b85c] hover:underline">
                    Hills Weather Channel
                  </Link>
                </li>
                <li>
                  <Link href="/#local-ads" className="hover:text-[#e5b85c] hover:underline">
                    Local Business &amp; Ads
                  </Link>
                </li>
                <li>
                  <Link href="/#photo-dispatches" className="hover:text-[#e5b85c] hover:underline">
                    From the Ground: Photos
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#e5b85c] hover:underline">
                    About &amp; Editorial Charter
                  </Link>
                </li>
              </ul>
            </div>

            {/* District Bureaus */}
            <div className="lg:col-span-2">
              <h3 className="text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                Hill Districts
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#dec9a8]">
                <li>
                  <Link href="/?district=churachandpur" className="hover:text-[#e5b85c] hover:underline">
                    Churachandpur
                  </Link>
                </li>
                <li>
                  <Link href="/?district=kangpokpi" className="hover:text-[#e5b85c] hover:underline">
                    Kangpokpi
                  </Link>
                </li>
                <li>
                  <Link href="/?district=jiribam" className="hover:text-[#e5b85c] hover:underline">
                    Jiribam
                  </Link>
                </li>
                <li>
                  <Link href="/?district=chandel" className="hover:text-[#e5b85c] hover:underline">
                    Chandel
                  </Link>
                </li>
              </ul>
            </div>

            {/* Reader Services */}
            <div className="lg:col-span-3">
              <h3 className="text-[11px] font-bold tracking-widest text-[#e5b85c] uppercase">
                Reader Services
              </h3>
              <ul className="mt-3 space-y-2 text-xs text-[#dec9a8]">
                <li>
                  <Link href="/subscribe" className="font-semibold text-[#e5b85c] hover:underline">
                    Subscribe (₹60/mo • Quarterly Exempt)
                  </Link>
                </li>
                <li>
                  <Link href="/distribution" className="hover:text-[#e5b85c] hover:underline">
                    Print &amp; Local Ad Placement
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#e5b85c] hover:underline">
                    Verification &amp; Corrections Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#bfa682]">
            <p>© {new Date().getFullYear()} Thinglhang Post &amp; Sahei Journal. All rights reserved.</p>
            <p>Verified Regional Journalism • English &amp; Thadou-Kuki Bilingual Edition</p>
          </div>
        </div>
      </footer>

      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Scroll back to top"
          className="fixed right-4 bottom-20 z-40 flex h-10 w-10 items-center justify-center border shadow-lg transition-transform hover:scale-105 cursor-pointer md:bottom-6"
          style={{
            backgroundColor: "var(--nav-bg)",
            borderColor: "#e5b85c",
            color: "#e5b85c",
          }}
        >
          <ArrowUp className="h-4 w-4" />
        </button>
      )}
    </>
  );
}
