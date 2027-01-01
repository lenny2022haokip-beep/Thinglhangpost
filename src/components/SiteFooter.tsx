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
        className="bg-footer-hills font-sans-ui mt-6 border-t-4 text-[#f5ecdb]"
        style={{ borderColor: "var(--gold-bright)" }}
      >
        <div className="mx-auto max-w-6xl px-4 py-7 pb-10 md:px-6 md:py-8 md:pb-8">
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 border-b border-[#f2be42]/25 pb-6 lg:grid-cols-12">
            {/* Brand & Mission */}
            <div className="col-span-2 lg:col-span-4">
              <Link href="/" className="inline-block">
                <h2 className="font-display text-2xl font-black text-[#fffdf8]">
                  Thinglhang <span style={{ color: "var(--gold-bright)" }}>Post</span>
                </h2>
              </Link>
              <p className="mt-1.5 text-xs leading-relaxed text-[#e6dfd1]">
                From the Hills, For the Hills. Independent, verified regional journalism and Sahei
                Local Magazine serving Churachandpur, Kangpokpi, Jiribam, and Chandel.
              </p>

              {/* Morning Brief Newsletter */}
              <div className="mt-4">
                <p className="text-[11px] font-bold tracking-widest text-[#f2be42] uppercase">
                  Morning Hills Digest (Free)
                </p>
                {subscribed ? (
                  <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#86efac]" role="status">
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Subscribed to the morning hill briefing.
                  </p>
                ) : (
                  <form onSubmit={handleNewsletter} className="mt-2">
                    <div className="flex overflow-hidden rounded-md border border-[#f2be42]/45">
                      <label htmlFor="footer-newsletter-email" className="sr-only">
                        Email address for morning hills digest
                      </label>
                      <div className="flex min-w-0 flex-1 items-center bg-[#0f1a14]/85 px-2.5">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#f2be42]" aria-hidden="true" />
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
                          className="w-full min-w-0 bg-transparent px-2 py-2 text-base text-[#fffdf8] placeholder:text-[#b8c4bc] outline-none sm:text-xs"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={submitting}
                        className="shrink-0 px-4 py-2 text-xs font-bold tracking-wider uppercase cursor-pointer disabled:opacity-60"
                        style={{ backgroundColor: "var(--gold-bright)", color: "#14221a" }}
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
            <div className="col-span-2 sm:col-span-1 lg:col-span-3">
              <h3 className="text-[11px] font-bold tracking-widest text-[#f2be42] uppercase">
                Publication
              </h3>
              <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-[#e6dfd1] sm:block sm:space-y-1.5">
                <li>
                  <Link href="/" className="hover:text-[#f2be42] hover:underline">
                    Front Page
                  </Link>
                </li>
                <li>
                  <Link
                    href="/sahei"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#fffdf8] hover:text-[#f2be42] hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-[#f2be42]" aria-hidden="true" />
                    Sahei Magazine
                  </Link>
                </li>
                <li>
                  <Link href="/sports" className="hover:text-[#f2be42] hover:underline">
                    Sports Desk
                  </Link>
                </li>
                <li>
                  <Link href="/jobs" className="hover:text-[#f2be42] hover:underline">
                    Local Jobs
                  </Link>
                </li>
                <li>
                  <Link href="/schemes" className="hover:text-[#f2be42] hover:underline">
                    Govt Schemes
                  </Link>
                </li>
                <li>
                  <Link href="/weather" className="hover:text-[#f2be42] hover:underline">
                    Weather Channel
                  </Link>
                </li>
                <li>
                  <Link href="/#local-ads" className="hover:text-[#f2be42] hover:underline">
                    Local Ads
                  </Link>
                </li>
                <li>
                  <Link href="/#photo-dispatches" className="hover:text-[#f2be42] hover:underline">
                    Photo Dispatches
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#f2be42] hover:underline">
                    Editorial Charter
                  </Link>
                </li>
              </ul>
            </div>

            {/* District Bureaus */}
            <div className="col-span-1 lg:col-span-2">
              <h3 className="text-[11px] font-bold tracking-widest text-[#f2be42] uppercase">
                Hill Districts
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#e6dfd1]">
                <li>
                  <Link href="/?district=churachandpur" className="hover:text-[#f2be42] hover:underline">
                    Churachandpur
                  </Link>
                </li>
                <li>
                  <Link href="/?district=kangpokpi" className="hover:text-[#f2be42] hover:underline">
                    Kangpokpi
                  </Link>
                </li>
                <li>
                  <Link href="/?district=jiribam" className="hover:text-[#f2be42] hover:underline">
                    Jiribam
                  </Link>
                </li>
                <li>
                  <Link href="/?district=chandel" className="hover:text-[#f2be42] hover:underline">
                    Chandel
                  </Link>
                </li>
              </ul>
            </div>

            {/* Reader Services */}
            <div className="col-span-1 lg:col-span-3">
              <h3 className="text-[11px] font-bold tracking-widest text-[#f2be42] uppercase">
                Reader Services
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs text-[#e6dfd1]">
                <li>
                  <Link href="/subscribe" className="font-semibold text-[#f2be42] hover:underline">
                    Subscribe (₹60/mo)
                  </Link>
                </li>
                <li>
                  <Link href="/distribution" className="hover:text-[#f2be42] hover:underline">
                    Print &amp; Ad Placement
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-[#f2be42] hover:underline">
                    Verification Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#cfd8d2]">
            <p>© {new Date().getFullYear()} Thinglhang Post &amp; Sahei Journal. All rights reserved.</p>
            <p>Verified Regional Journalism • English &amp; Thadou-Kuki Edition</p>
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
