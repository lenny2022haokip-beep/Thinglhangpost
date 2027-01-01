import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";

export default function AboutPage() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <MastheadHeader breakingArticles={[]} />

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8">
        <Link
          href="/"
          className="font-sans-ui mb-5 inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
          style={{ color: "var(--ink)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Front Page
        </Link>

        <article
          className="border border-t-4 p-6 sm:p-10"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border-dark)",
            borderTopColor: "var(--red)",
          }}
        >
          <span
            className="font-sans-ui inline-block px-3 py-1 text-[11px] font-bold tracking-widest uppercase text-white"
            style={{ backgroundColor: "var(--red)" }}
          >
            Editorial Charter &amp; Masthead
          </span>

          <h1 className="font-display mt-3 text-3xl font-black sm:text-5xl" style={{ color: "var(--ink)" }}>
            About Thinglhang Post
          </h1>
          <p className="mt-3 text-base italic" style={{ color: "var(--ink-light)" }}>
            “From the Hills, For the Hills — Dignified, verified regional journalism for the
            Kuki-Zo community and neighboring hill districts.”
          </p>

          <div className="mt-7 grid grid-cols-1 gap-8 md:grid-cols-12">
            <div className="space-y-5 md:col-span-7">
              <p className="broadsheet-dropcap">
                Thinglhang Post was founded to bridge the information gap across Manipur’s hill
                districts—providing calm, verified, and accessible reporting from Churachandpur,
                Kangpokpi, Jiribam, and Chandel in both English and Thadou-Kuki.
              </p>
              <p>
                In moments of crisis or highway disruption, misinformation travels faster than
                official confirmation. Our newsroom works directly with village authorities,
                humanitarian volunteers, and civil society organizations (CSOs) to publish
                timestamped, source-verified bulletins alongside human-interest reporting.
              </p>

              <h2 className="font-display pt-2 text-2xl font-bold" style={{ color: "var(--ink)" }}>
                Verification &amp; Corrections Standards
              </h2>
              <ul className="space-y-2.5 text-sm">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} />
                  <span>
                    <strong>Two-Source Rule:</strong> Ground reports submitted via our Community
                    Tip-Line are corroborated with local bureau desks before moving to the front page.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} />
                  <span>
                    <strong>Public-Service Safety Pledge:</strong> Urgent CSO advisories, ambulance
                    corridor notices, and relief camp updates are always published free of paywalls.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" style={{ color: "var(--red)" }} />
                  <span>
                    <strong>Transparent Corrections:</strong> Any factual correction is logged at the
                    top of the dispatch with an updated timestamp.
                  </span>
                </li>
              </ul>
            </div>

            <aside
              className="space-y-5 border p-5 md:col-span-5"
              style={{ backgroundColor: "var(--paper-dark)", borderColor: "var(--border-dark)" }}
            >
              <div>
                <h3
                  className="font-sans-ui flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase"
                  style={{ color: "var(--red)" }}
                >
                  <MapPin className="h-4 w-4" />
                  Regional Reporting Desks
                </h3>
                <ul className="font-sans-ui mt-3 space-y-2 text-xs" style={{ color: "var(--ink)" }}>
                  <li>
                    <strong>Churachandpur (Lamka):</strong> Central Editorial &amp; CSO Press Desk
                  </li>
                  <li>
                    <strong>Kangpokpi (Sadar Hills):</strong> NH-2 Highway &amp; Civic Bureau
                  </li>
                  <li>
                    <strong>Jiribam:</strong> Relief Shelters &amp; Foothill Corridor Desk
                  </li>
                  <li>
                    <strong>Chandel:</strong> Border Trade, Youth &amp; Education Desk
                  </li>
                </ul>
              </div>

              <div className="border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <h3
                  className="font-sans-ui flex items-center gap-1.5 text-xs font-bold tracking-widest uppercase"
                  style={{ color: "var(--ink)" }}
                >
                  <BookOpen className="h-4 w-4" style={{ color: "var(--red)" }} />
                  Sahei Local Magazine
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                  Our monthly cultural &amp; literary companion documenting oral histories, weaving
                  traditions, and community resilience.
                </p>
                <div className="font-sans-ui mt-4 flex flex-wrap gap-2">
                  <Link
                    href="/sahei"
                    className="px-3.5 py-2 text-xs font-bold uppercase text-white"
                    style={{ backgroundColor: "var(--ink)" }}
                  >
                    Visit Sahei Center
                  </Link>
                  <Link
                    href="/subscribe"
                    className="px-3.5 py-2 text-xs font-bold uppercase text-white"
                    style={{ backgroundColor: "var(--red)" }}
                  >
                    Subscribe ₹60/mo
                  </Link>
                </div>
              </div>

              <div className="border-t pt-4" style={{ borderColor: "var(--border)" }}>
                <span className="font-sans-ui inline-flex items-center gap-1.5 text-xs font-bold uppercase" style={{ color: "var(--ink)" }}>
                  <ShieldCheck className="h-4 w-4" style={{ color: "var(--red)" }} />
                  Print &amp; Local Ads
                </span>
                <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
                  Explore regional print drop points and local business sponsorship slots.
                </p>
                <Link
                  href="/distribution"
                  className="font-sans-ui mt-2 inline-block text-xs font-bold uppercase underline"
                  style={{ color: "var(--red)" }}
                >
                  View Distribution &amp; Ads →
                </Link>
              </div>
            </aside>
          </div>
        </article>
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
