"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, BookOpen, CheckCircle2, Crown, ShieldCheck, Sparkles } from "lucide-react";
import { MastheadHeader } from "@/components/MastheadHeader";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { SiteFooter } from "@/components/SiteFooter";
import { SUBSCRIPTION_PLANS } from "@/data/seed";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import type { SubscriptionPlanId } from "@/types/news";

export default function SubscribePage() {
  const { subscription, hasPremiumAccess, activateSubscription, clearSubscription } =
    useNewsPreferences();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlanId>("quarterly_120_exempt");
  const [subscriberName, setSubscriberName] = useState("");
  const [contact, setContact] = useState("");
  const [paymentRef, setPaymentRef] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const activePlanObj =
    SUBSCRIPTION_PLANS.find((p) => p.id === selectedPlan) || SUBSCRIPTION_PLANS[2];

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const days =
      selectedPlan === "quarterly_120_exempt"
        ? 90
        : selectedPlan === "monthly_60"
        ? 30
        : 30;
    const expires = new Date();
    expires.setDate(expires.getDate() + days);

    const dbStatus =
      selectedPlan === "one_month_exemption"
        ? "grace_exemption"
        : isSupabaseConfigured
        ? "pending_verification"
        : "active";

    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.from("subscriptions").insert({
        subscriber_name: subscriberName.trim() || "Hill Reader",
        contact: contact.trim(),
        plan_type: selectedPlan,
        amount_inr: activePlanObj.priceInr,
        payment_ref: paymentRef.trim() || null,
        status: dbStatus,
        expires_at: expires.toISOString(),
      });
    }

    activateSubscription({
      planId: selectedPlan,
      subscriberName: subscriberName.trim() || "Hill Reader",
      contact: contact.trim() || "Verified Reader",
      status: selectedPlan === "one_month_exemption" ? "grace_exemption" : "active",
      expiresAt: expires.toISOString(),
    });

    setSubmitting(false);
    setSuccessMsg(
      dbStatus === "pending_verification"
        ? `${activePlanObj.name} submitted! Your UPI reference is queued for verification in the Editorial Desk.`
        : `${activePlanObj.name} activated! You now have full access to all premium dispatches and Sahei Magazine.`
    );
  };

  return (
    <div className="min-h-screen overflow-x-hidden pb-20 md:pb-10">
      <MastheadHeader breakingArticles={[]} />

      <main id="main-content" className="mx-auto max-w-5xl px-4 py-6 md:px-6 md:py-8">
        <Link
          href="/"
          className="font-sans-ui mb-5 inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase hover:underline"
          style={{ color: "var(--muted)" }}
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Front Page
        </Link>

        <div
          className="border border-t-4 p-6 sm:p-8"
          style={{
            backgroundColor: "var(--cream)",
            borderColor: "var(--border)",
            borderTopColor: "var(--gold)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span
                className="font-sans-ui inline-flex items-center gap-1.5 px-2.5 py-0.5 text-[11px] font-bold tracking-widest uppercase"
                style={{ backgroundColor: "var(--gold)", color: "#1a1208" }}
              >
                <Crown className="h-3.5 w-3.5" />
                Thinglhang Post + Sahei Membership
              </span>
              <h1 className="font-display mt-2 text-3xl font-black sm:text-4xl" style={{ color: "var(--ink)" }}>
                Support Independent Hill Journalism
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm" style={{ color: "var(--ink-light)" }}>
                Unlock full investigative reports and <strong>Sahei Local Magazine</strong> for just{" "}
                <strong>₹60/month</strong> or <strong>₹120/quarter (1 month exempt)</strong>. Urgent
                CSO &amp; relief advisories remain free for everyone.
              </p>
            </div>

            {hasPremiumAccess && subscription && (
              <div
                className="font-sans-ui border p-3 text-xs"
                style={{ backgroundColor: "var(--gold-pale)", borderColor: "var(--gold)", color: "#1a1208" }}
              >
                <div className="flex items-center gap-1.5 font-bold uppercase">
                  <ShieldCheck className="h-4 w-4" />
                  Active Pass ({subscription.planId.replace(/_/g, " ")})
                </div>
                <p className="mt-0.5 text-[11px]">
                  Valid until {new Date(subscription.expiresAt).toLocaleDateString("en-IN")}
                </p>
                <button
                  type="button"
                  onClick={clearSubscription}
                  className="mt-1.5 text-[11px] font-bold underline cursor-pointer"
                >
                  Switch to Free Preview
                </button>
              </div>
            )}
          </div>

          {successMsg && (
            <div
              className="font-sans-ui mt-5 flex flex-wrap items-center justify-between gap-3 border p-4 text-xs font-semibold"
              style={{ backgroundColor: "var(--paper)", borderColor: "var(--gold)", color: "var(--ink)" }}
            >
              <span className="inline-flex items-center gap-2">
                <Sparkles className="h-4 w-4" style={{ color: "var(--gold)" }} />
                {successMsg}
              </span>
              <div className="flex gap-2">
                <Link
                  href="/sahei"
                  className="inline-flex items-center gap-1 px-3 py-1.5 font-bold uppercase text-white"
                  style={{ backgroundColor: "var(--red)" }}
                >
                  <BookOpen className="h-3.5 w-3.5" />
                  Read Sahei Magazine
                </Link>
              </div>
            </div>
          )}

          {/* Plan Cards */}
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
            {SUBSCRIPTION_PLANS.map((plan) => {
              const isSelected = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedPlan(plan.id)}
                  className="flex flex-col justify-between border-2 p-5 text-left transition-colors cursor-pointer"
                  style={{
                    backgroundColor: isSelected ? "var(--paper)" : "var(--cream)",
                    borderColor: isSelected
                      ? "var(--red)"
                      : plan.recommended
                      ? "var(--gold)"
                      : "var(--border)",
                  }}
                >
                  <div>
                    <div className="font-sans-ui flex items-center justify-between gap-2">
                      <span
                        className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase"
                        style={{
                          backgroundColor: plan.recommended ? "var(--red)" : "var(--gold-pale)",
                          color: plan.recommended ? "#ffffff" : "#1a1208",
                        }}
                      >
                        {plan.badge}
                      </span>
                      {isSelected && (
                        <CheckCircle2 className="h-4 w-4" style={{ color: "var(--red)" }} />
                      )}
                    </div>

                    <h2 className="font-display mt-3 text-xl font-black" style={{ color: "var(--ink)" }}>
                      {plan.name}
                    </h2>
                    <p className="font-sans-ui mt-1 text-lg font-bold" style={{ color: "var(--red)" }}>
                      {plan.billingLabel}
                    </p>
                    <p className="font-sans-ui mt-1 text-xs" style={{ color: "var(--muted)" }}>
                      {plan.exemptionNote}
                    </p>

                    <ul className="font-sans-ui mt-4 space-y-2 text-xs" style={{ color: "var(--ink-light)" }}>
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" style={{ color: "var(--gold)" }} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Checkout / Exemption Form */}
          <form
            onSubmit={handleActivate}
            className="font-sans-ui mt-8 border p-5 sm:p-6"
            style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}
          >
            <h3 className="font-display text-xl font-bold" style={{ color: "var(--ink)" }}>
              Complete Activation — {activePlanObj.name} ({activePlanObj.billingLabel})
            </h3>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={subscriberName}
                  onChange={(e) => setSubscriberName(e.target.value)}
                  placeholder="e.g. Thangboi Haokip"
                  className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold uppercase" style={{ color: "var(--muted)" }}>
                  Phone / WhatsApp or Email *
                </label>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="e.g. 98620-XXXXX"
                  className="w-full border bg-transparent px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                />
              </div>
            </div>

            {activePlanObj.priceInr > 0 && (
              <div
                className="mt-4 border p-4 text-xs"
                style={{ backgroundColor: "var(--cream)", borderColor: "var(--border)" }}
              >
                <p className="font-bold uppercase" style={{ color: "var(--ink)" }}>
                  UPI Payment Instructions (₹{activePlanObj.priceInr})
                </p>
                <p className="mt-1" style={{ color: "var(--ink-light)" }}>
                  Send <strong>₹{activePlanObj.priceInr}</strong> via GPay / PhonePe / Paytm to UPI
                  ID <code className="font-bold">thinglhangpost@upi</code> and enter your 12-digit
                  UPI transaction reference below (optional in preview mode).
                </p>
                <input
                  type="text"
                  required={isSupabaseConfigured && activePlanObj.priceInr > 0}
                  value={paymentRef}
                  onChange={(e) => setPaymentRef(e.target.value)}
                  placeholder={
                    isSupabaseConfigured
                      ? "12-digit UPI Transaction ID / Reference *"
                      : "UPI Transaction ID / Reference (optional in preview)"
                  }
                  className="mt-2.5 w-full border bg-transparent px-3 py-2 text-sm outline-none"
                  style={{ borderColor: "var(--border)", color: "var(--ink)" }}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 py-3 text-xs font-bold tracking-widest uppercase text-white cursor-pointer"
              style={{ backgroundColor: "var(--red)" }}
            >
              <Crown className="h-4 w-4" />
              {submitting
                ? "Activating Pass..."
                : activePlanObj.priceInr === 0
                ? "Start 1-Month Free Exemption"
                : `Activate ${activePlanObj.name} (₹${activePlanObj.priceInr})`}
            </button>
          </form>

          {/* Plan FAQ & Public-Service Pledge */}
          <div
            className="mt-8 grid grid-cols-1 gap-4 border-t pt-6 sm:grid-cols-3"
            style={{ borderColor: "var(--border)" }}
          >
            <div className="border p-4" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
              <h4 className="font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                How does the 1-Month Exemption work?
              </h4>
              <p className="font-sans-ui mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                New or displaced readers get a 30-day free exemption pass, and our Quarterly Plan
                charges ₹120 for 3 months (giving 1 full month free every quarter).
              </p>
            </div>

            <div className="border p-4" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
              <h4 className="font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                Do CSO &amp; Relief Alerts stay free?
              </h4>
              <p className="font-sans-ui mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                Yes. Urgent highway advisories, CSO resolutions, and humanitarian bulletins are
                always 100% free as a public community service.
              </p>
            </div>

            <div className="border p-4" style={{ backgroundColor: "var(--paper)", borderColor: "var(--border)" }}>
              <h4 className="font-display text-base font-bold" style={{ color: "var(--ink)" }}>
                What is included in Sahei?
              </h4>
              <p className="font-sans-ui mt-1 text-xs leading-relaxed" style={{ color: "var(--ink-light)" }}>
                Every ₹60/month or Quarterly pass unlocks all issues of{" "}
                <Link href="/sahei" className="font-bold underline" style={{ color: "var(--red)" }}>
                  Sahei Local Magazine
                </Link>{" "}
                alongside full investigative reports.
              </p>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
      <MobileBottomNav />
    </div>
  );
}

