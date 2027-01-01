import React from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, MapPin, Newspaper, Radio, Truck } from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";

const DROP_POINTS = [
  {
    district: "Churachandpur",
    hub: "Lamka Central Desk & Tuibong Bazar",
    schedule: "Daily 6:30 AM Broadsheet • Monthly Sahei Print",
    notes: "Copies distributed to town reading kiosks, colleges, and relief coordination offices.",
  },
  {
    district: "Kangpokpi",
    hub: "Kangpokpi Town & Motbung Transit Point",
    schedule: "Daily 7:30 AM Broadsheet • Highway Bulletins",
    notes: "Coordinated with Sadar Hills youth clubs and volunteer dispatch riders.",
  },
  {
    district: "Jiribam",
    hub: "Jiribam Relief Coordination Centers",
    schedule: "Bi-weekly Print Bundle + Daily WhatsApp PDF",
    notes: "Priority low-data PDF summaries formatted for 2G/3G mobile networks.",
  },
  {
    district: "Chandel",
    hub: "Chandel HQ & Border Market Hubs",
    schedule: "Tri-weekly Print + Daily Digital Edition",
    notes: "Shared via community learning centers and offline Wi-Fi library nodes.",
  },
];

export default function DistributionPage() {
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

        <section
          className="border border-t-4 p-6 sm:p-10"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border-dark)",
            borderTopColor: "var(--gold)",
          }}
        >
          <span
            className="font-sans-ui inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-bold tracking-widest uppercase"
            style={{ backgroundColor: "var(--gold-bright)", color: "#1b1209" }}
          >
            <Truck className="h-3.5 w-3.5" />
            Print &amp; Digital Circulation
          </span>

          <h1 className="font-display mt-3 text-3xl font-black sm:text-5xl" style={{ color: "var(--ink)" }}>
            Reaching Every Hill &amp; Relief Center
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base" style={{ color: "var(--ink-light)" }}>
            Thinglhang Post and Sahei Local Magazine combine morning print broadsheets, WhatsApp
            quote cards, audio briefings, and lightweight digital editions so patchy networks never
            cut off vital community information.
          </p>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {DROP_POINTS.map((dp) => (
              <div
                key={dp.district}
                className="border p-5"
                style={{ backgroundColor: "var(--paper)", borderColor: "var(--border-dark)" }}
              >
                <div className="font-sans-ui flex items-center justify-between text-xs font-bold uppercase">
                  <span className="inline-flex items-center gap-1.5" style={{ color: "var(--red)" }}>
                    <MapPin className="h-4 w-4" />
                    {dp.district}
                  </span>
                </div>
                <h2 className="font-display mt-2 text-xl font-bold" style={{ color: "var(--ink)" }}>
                  {dp.hub}
                </h2>
                <p className="font-sans-ui mt-1 text-xs font-semibold" style={{ color: "var(--muted)" }}>
                  {dp.schedule}
                </p>
                <p className="mt-2.5 text-sm" style={{ color: "var(--ink-light)" }}>
                  {dp.notes}
                </p>
              </div>
            ))}
          </div>

          <div
            className="mt-8 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="border p-4" style={{ backgroundColor: "var(--paper-dark)", borderColor: "var(--border)" }}>
              <Newspaper className="h-5 w-5" style={{ color: "var(--red)" }} />
              <h3 className="font-display mt-2 text-lg font-bold" style={{ color: "var(--ink)" }}>
                WhatsApp Quote Cards
              </h3>
              <p className="mt-1 text-xs" style={{ color: "var(--ink-light)" }}>
                Tap “Quote Card” on any story to generate an instant PNG ready for local WhatsApp
                groups.
              </p>
            </div>

            <div className="border p-4" style={{ backgroundColor: "var(--paper-dark)", borderColor: "var(--border)" }}>
              <Radio className="h-5 w-5" style={{ color: "var(--red)" }} />
              <h3 className="font-display mt-2 text-lg font-bold" style={{ color: "var(--ink)" }}>
                2-Min Audio Briefings
              </h3>
              <p className="mt-1 text-xs" style={{ color: "var(--ink-light)" }}>
                Spoken daily summaries on the homepage in English and Thadou-Kuki for commuters.
              </p>
            </div>

            <div className="border p-4" style={{ backgroundColor: "var(--paper-dark)", borderColor: "var(--border)" }}>
              <BookOpen className="h-5 w-5" style={{ color: "var(--red)" }} />
              <h3 className="font-display mt-2 text-lg font-bold" style={{ color: "var(--ink)" }}>
                Sahei Print + Digital
              </h3>
              <p className="mt-1 text-xs" style={{ color: "var(--ink-light)" }}>
                Included in the ₹60/month pass and ₹120 quarterly pass (with 1-month exemption).
              </p>
            </div>
          </div>

          <div id="advertise" className="font-sans-ui mt-7 flex flex-wrap gap-3">
            <Link
              href="/subscribe"
              className="px-5 py-2.5 text-xs font-bold tracking-wider uppercase text-white"
              style={{ backgroundColor: "var(--red)" }}
            >
              Get Reader Pass (₹60/mo)
            </Link>
            <Link
              href="/about"
              className="border px-5 py-2.5 text-xs font-bold tracking-wider uppercase"
              style={{ borderColor: "var(--ink)", color: "var(--ink)" }}
            >
              About &amp; Editorial Charter
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}
