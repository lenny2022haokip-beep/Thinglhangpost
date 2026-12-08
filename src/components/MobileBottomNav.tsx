"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Briefcase, CloudSun, Home, Landmark } from "lucide-react";

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Mobile navigation"
      className="font-sans-ui fixed right-0 bottom-0 left-0 z-50 grid grid-cols-5 border-t pb-[max(0.25rem,env(safe-area-inset-bottom))] md:hidden"
      style={{
        backgroundColor: "var(--nav-bg)",
        borderColor: "var(--gold)",
        color: "#f5ecdb",
      }}
    >
      <Link
        href="/"
        className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 border-t-2 px-1 text-[10px] font-semibold tracking-wider uppercase ${
          pathname === "/" ? "border-[#e5b85c] text-[#e5b85c]" : "border-transparent text-[#f5ecdb]/80"
        }`}
      >
        <Home className="h-4 w-4" />
        <span>News</span>
      </Link>

      <Link
        href="/sahei"
        className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 border-t-2 px-1 text-[10px] font-semibold tracking-wider uppercase ${
          pathname === "/sahei"
            ? "border-[#e5b85c] text-[#e5b85c]"
            : "border-transparent text-[#f5ecdb]/80"
        }`}
      >
        <BookOpen className="h-4 w-4" />
        <span>Sahei</span>
      </Link>

      <Link
        href="/jobs"
        className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 border-t-2 px-1 text-[10px] font-semibold tracking-wider uppercase ${
          pathname === "/jobs"
            ? "border-[#e5b85c] text-[#e5b85c]"
            : "border-transparent text-[#f5ecdb]/80"
        }`}
      >
        <Briefcase className="h-4 w-4" />
        <span>Jobs</span>
      </Link>

      <Link
        href="/schemes"
        className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 border-t-2 px-1 text-[10px] font-semibold tracking-wider uppercase ${
          pathname === "/schemes"
            ? "border-[#e5b85c] text-[#e5b85c]"
            : "border-transparent text-[#f5ecdb]/80"
        }`}
      >
        <Landmark className="h-4 w-4" />
        <span>Schemes</span>
      </Link>

      <Link
        href="/weather"
        className={`flex min-h-[52px] flex-col items-center justify-center gap-0.5 border-t-2 px-1 text-[10px] font-semibold tracking-wider uppercase ${
          pathname === "/weather"
            ? "border-[#e5b85c] text-[#e5b85c]"
            : "border-transparent text-[#f5ecdb]/80"
        }`}
      >
        <CloudSun className="h-4 w-4" />
        <span>Weather</span>
      </Link>
    </nav>
  );
}
