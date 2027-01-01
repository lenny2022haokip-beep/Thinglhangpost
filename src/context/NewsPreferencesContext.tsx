"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { Language, SubscriptionPlanId } from "@/types/news";

export interface LocalSubscriptionState {
  planId: SubscriptionPlanId;
  subscriberName: string;
  contact: string;
  status: "active" | "grace_exemption";
  expiresAt: string;
}

interface PreferencesContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  savedIds: string[];
  toggleSaveArticle: (id: string) => void;
  subscription: LocalSubscriptionState | null;
  hasPremiumAccess: boolean;
  activateSubscription: (sub: LocalSubscriptionState) => void;
  clearSubscription: () => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const PreferencesContext = createContext<PreferencesContextValue | undefined>(undefined);

export function NewsPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>("en");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [subscription, setSubscription] = useState<LocalSubscriptionState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    try {
      const storedLang = localStorage.getItem("tp_lang");
      if (storedLang === "en" || storedLang === "kuki") setLang(storedLang);
      const storedSaved = localStorage.getItem("tp_saved");
      if (storedSaved) setSavedIds(JSON.parse(storedSaved));
      const storedSub = localStorage.getItem("tp_subscription");
      if (storedSub) {
        const parsed = JSON.parse(storedSub) as LocalSubscriptionState;
        if (new Date(parsed.expiresAt).getTime() > Date.now()) {
          setSubscription(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = () => {
    setLang((prev) => {
      const next = prev === "en" ? "kuki" : "en";
      try {
        localStorage.setItem("tp_lang", next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const toggleSaveArticle = (id: string) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem("tp_saved", JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const activateSubscription = (sub: LocalSubscriptionState) => {
    setSubscription(sub);
    try {
      localStorage.setItem("tp_subscription", JSON.stringify(sub));
    } catch {
      // ignore
    }
  };

  const clearSubscription = () => {
    setSubscription(null);
    try {
      localStorage.removeItem("tp_subscription");
    } catch {
      // ignore
    }
  };

  const hasPremiumAccess = Boolean(
    subscription && new Date(subscription.expiresAt).getTime() > Date.now()
  );

  return (
    <PreferencesContext.Provider
      value={{
        lang,
        setLang,
        toggleLang,
        savedIds,
        toggleSaveArticle,
        subscription,
        hasPremiumAccess,
        activateSubscription,
        clearSubscription,
        toastMessage,
        showToast,
      }}
    >
      {children}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={`font-sans-ui fixed bottom-20 left-1/2 z-[70] -translate-x-1/2 border px-4 py-2 text-xs font-bold tracking-wide shadow-xl transition-opacity duration-150 md:bottom-6 ${
          toastMessage ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        style={{
          backgroundColor: "#21150b",
          borderColor: "#e5b85c",
          color: "#faf3e6",
        }}
      >
        {toastMessage || ""}
      </div>
    </PreferencesContext.Provider>
  );
}

export function useNewsPreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) {
    throw new Error("useNewsPreferences must be used within NewsPreferencesProvider");
  }
  return ctx;
}
