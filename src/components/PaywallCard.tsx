"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown, Sparkles } from "lucide-react";
import { SUBSCRIPTION_PLANS } from "@/data/seed";
import { useNewsPreferences } from "@/context/NewsPreferencesContext";

interface PaywallCardProps {
  contextTitle?: string;
}

export function PaywallCard({ contextTitle }: PaywallCardProps) {
  const { activateSubscription } = useNewsPreferences();

  const handleQuickExemption = () => {
    const expires = new Date();
    expires.setDate(expires.getDate() + 30);
    activateSubscription({
      planId: "one_month_exemption",
      subscriberName: "Hill Reader",
      contact: "30-Day Exemption",
      status: "grace_exemption",
      expiresAt: expires.toISOString(),
    });
  };

  return (
    <div
      className="my-6 border-2 p-5 sm:p-7"
      style={{
        backgroundColor: "var(--paper)",
        borderColor: "var(--gold)",
      }}
    >
      <div className="font-sans-ui flex flex-wrap items-center gap-2 text-xs font-bold tracking-widest uppercase">
        <span
          className="inline-flex items-center gap-1.5 px-2.5 py-0.5"
          style={{ backgroundColor: "var(--gold)", color: "#1a1208" }}
        >
          <Crown className="h-3.5 w-3.5" />
          Subscriber Exclusive
        </span>
        <span style={{ color: "var(--red)" }}>Thinglhang Post + Sahei Magazine</span>
      </div>

      <h3 className="font-display mt-3 text-xl font-black sm:text-2xl" style={{ color: "var(--ink)" }}>
        {contextTitle || "Continue Reading Full Dispatches & Sahei Magazine"}
      </h3>
      <p className="mt-1.5 text-sm" style={{ color: "var(--ink-light)" }}>
        Urgent CSO &amp; humanitarian alerts always remain free. Support independent hill
        journalism for <strong>₹60/month</strong>, choose our{" "}
        <strong>Quarterly Pass (₹120 with 1 month exempt)</strong>, or start with a{" "}
        <strong>1-month free exemption</strong>.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {SUBSCRIPTION_PLANS.map((plan) => (
          <div
            key={plan.id}
            className="flex flex-col justify-between border p-3.5"
            style={{
              backgroundColor: "var(--cream)",
              borderColor: plan.recommended ? "var(--red)" : "var(--border)",
            }}
          >
            <div>
              <span
                className="font-sans-ui text-[11px] font-bold tracking-wider uppercase"
                style={{ color: plan.recommended ? "var(--red)" : "var(--ink)" }}
              >
                {plan.badge}
              </span>
              <h4 className="font-display mt-0.5 text-base font-bold" style={{ color: "var(--ink)" }}>
                {plan.name}
              </h4>
              <p className="font-sans-ui mt-1 text-sm font-bold" style={{ color: "var(--ink)" }}>
                {plan.billingLabel}
              </p>
              <p className="font-sans-ui mt-1 text-[11px]" style={{ color: "var(--muted)" }}>
                {plan.exemptionNote}
              </p>
            </div>

            <ul className="font-sans-ui mt-3 space-y-1 text-[11px]" style={{ color: "var(--ink-light)" }}>
              {plan.features.slice(0, 2).map((feat) => (
                <li key={feat} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0" style={{ color: "var(--gold)" }} />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="font-sans-ui mt-5 flex flex-wrap gap-3">
        <Link
          href="/subscribe"
          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 px-5 py-2.5 text-xs font-bold tracking-wider uppercase text-white"
          style={{ backgroundColor: "var(--red)" }}
        >
          <Crown className="h-4 w-4" />
          Subscribe (₹60/mo or Quarterly)
        </Link>
        <button
          type="button"
          onClick={handleQuickExemption}
          className="inline-flex min-h-[42px] items-center justify-center gap-2 border px-4 py-2.5 text-xs font-bold tracking-wider uppercase cursor-pointer"
          style={{ borderColor: "var(--gold)", color: "var(--ink)" }}
        >
          <Sparkles className="h-4 w-4" style={{ color: "var(--gold)" }} />
          Activate 1-Month Exemption
        </button>
      </div>
    </div>
  );
}

