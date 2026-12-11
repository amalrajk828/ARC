"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import EditorialHeader from "./EditorialHeader";
import { useAuth } from "@/components/providers/AuthProvider";
import { isProtectedDeskRoute } from "@/lib/auth";

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { status } = useAuth();

  const isStandalone = pathname.startsWith("/opt-out/") || pathname === "/login";
  const isHome = pathname === "/";
  const isProtected = isProtectedDeskRoute(pathname);

  useEffect(() => {
    if (isProtected && status === "unauthenticated") {
      const search =
        typeof window !== "undefined" ? window.location.search : "";
      const nextTarget = `${pathname}${search}`;
      router.replace(`/login?next=${encodeURIComponent(nextTarget)}`);
    }
  }, [isProtected, status, pathname, router]);

  if (isStandalone) {
    return <>{children}</>;
  }

  if (isProtected && status !== "authenticated") {
    return (
      <div className="min-h-screen bg-black text-[#f4f1ea] flex items-center justify-center px-6">
        <p className="font-tech text-[12px] uppercase tracking-[0.16em] text-white/65">
          {status === "loading"
            ? "Checking workspace session..."
            : "Redirecting to login..."}
        </p>
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen flex flex-col text-[#f4f1ea] ${
        isHome ? "bg-black" : "bg-[#04121c]"
      }`}
    >
      <EditorialHeader />
      <main className={isHome ? "flex-1" : "flex-1 py-10 sm:py-14 px-[var(--g)]"}>
        {isHome ? (
          children
        ) : (
          <div className="max-w-[1380px] mx-auto">{children}</div>
        )}
      </main>
      {!isHome && (
        <footer className="border-t border-[rgba(244,241,234,0.16)] bg-[#04121c]">
          <div className="max-w-[1440px] mx-auto px-[var(--g)] py-7 flex flex-wrap items-baseline justify-between gap-4 text-[13px] text-[rgba(244,241,234,0.62)]">
            <p className="max-w-[68ch]">
              Website-development lead discovery, audit &amp; approval workspace for ARC Innovation. Every outreach email requires explicit human approval and includes opt-out protection.
            </p>
            <p className="font-tech text-[11px] tracking-[0.14em] uppercase text-[rgba(244,241,234,0.8)]">
              © 2026 ARC Innovation · Malappuram &amp; Kerala
            </p>
          </div>
        </footer>
      )}
    </div>
  );
}
