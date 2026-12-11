"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import { isProtectedDeskRoute } from "@/lib/auth";

const DESK_NAV_LINKS = [
  { label: "Overview", href: "/" },
  { label: "Leads", href: "/leads" },
  { label: "Queue", href: "/queue" },
  { label: "Search", href: "/settings/search" },
  { label: "Pricing", href: "/settings/pricing" },
];

const PUBLIC_NAV_LINKS = [
  { label: "What we bring", href: "/#services" },
  { label: "Packages", href: "/#packages" },
  { label: "Contact", href: "/#contact" },
];

const subscribeScroll = (callback: () => void) => {
  window.addEventListener("scroll", callback, { passive: true });
  return () => window.removeEventListener("scroll", callback);
};

const getScrolledSnapshot = () => window.scrollY > 60;
const getScrolledServerSnapshot = () => false;

export default function EditorialHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const scrolled = useSyncExternalStore(
    subscribeScroll,
    getScrolledSnapshot,
    getScrolledServerSnapshot
  );
  const { isAuthenticated, logout } = useAuth();
  const { drafts, sentTodayCount, settings } = useSampleData();

  const pendingCount = drafts.filter((d) => d.status === "PENDING_REVIEW").length;
  const visibleOnHome = scrolled || mobileOpen;

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = () => {
    setMobileOpen(false);
    logout();
    if (isProtectedDeskRoute(pathname)) {
      router.replace("/login");
    }
  };

  const handlePublicAnchorClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setMobileOpen(false);
    if (!isHome) return;
    const hashId = href.split("#")[1];
    if (!hashId) return;
    const el = document.getElementById(hashId);
    if (!el) return;
    e.preventDefault();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const targetY = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: targetY,
      behavior: reduce ? "auto" : "smooth",
    });
    window.history.replaceState(null, "", `#${hashId}`);
  };

  return (
    <header
      aria-hidden={isHome && !visibleOnHome}
      className={
        isHome
          ? `fixed top-0 inset-x-0 z-40 w-full border-b border-white/10 bg-black/80 backdrop-blur-md transition-[transform,opacity,visibility] duration-300 ease-out ${
              visibleOnHome
                ? "translate-y-0 opacity-100 visible pointer-events-auto"
                : "-translate-y-full opacity-0 invisible pointer-events-none"
            }`
          : "relative z-30 w-full border-b border-white/10 bg-black/55 backdrop-blur-md"
      }
    >
      <div className="max-w-[1440px] mx-auto px-[var(--g)] py-3 flex items-center justify-between gap-4">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-baseline gap-3 text-[#f4f1ea] no-underline group"
        >
          <span className="font-tech text-[12px] tracking-[0.16em] uppercase font-medium text-[#f4f1ea]">
            ARC Innovation
          </span>
          <span className="hidden md:inline font-tech text-[11px] tracking-[0.14em] uppercase text-[rgba(244,241,234,0.62)]">
            {isAuthenticated ? "Lead Desk · Malappuram & Kerala" : "Malappuram & Kerala"}
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="hidden md:flex items-center gap-6"
        >
          {isAuthenticated
            ? DESK_NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    data-active={active ? "true" : "false"}
                    className="arc-nav-link"
                  >
                    <span>{item.label}</span>
                    {item.href === "/queue" && pendingCount > 0 && (
                      <span className="text-[#ffc233] font-medium">
                        ({pendingCount})
                      </span>
                    )}
                  </Link>
                );
              })
            : PUBLIC_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handlePublicAnchorClick(e, item.href)}
                  className="arc-nav-link"
                >
                  <span>{item.label}</span>
                </Link>
              ))}
        </nav>

        <div className="flex items-center gap-3 sm:gap-4">
          {isAuthenticated ? (
            <>
              <div className="hidden sm:inline-flex items-center gap-2 font-tech text-[11px] tracking-[0.14em] uppercase text-[rgba(244,241,234,0.75)]">
                <span className="arc-dot bg-[#2be3a0]" />
                <span>
                  {sentTodayCount}/{settings.dailySendLimit} sent
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[3px] border border-white/20 hover:bg-white/10 font-tech text-[11px] tracking-[0.12em] uppercase text-white/80 hover:text-white transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-3.5 py-1.5 rounded-[3px] bg-[#f2a352] hover:bg-[#f6b46b] font-tech text-[11px] tracking-[0.14em] uppercase font-semibold text-[#0c0d0f] transition-colors"
            >
              Login
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label="Toggle menu"
            className="md:hidden inline-flex items-center justify-center w-9 h-9 border border-[rgba(244,241,234,0.22)] text-[#f4f1ea]"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (!isHome || visibleOnHome) && (
        <div className="md:hidden border-t border-white/10 bg-black/95 px-[var(--g)] py-3 space-y-1">
          {isAuthenticated ? (
            <>
              {DESK_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between py-2.5 font-tech text-[12px] tracking-[0.14em] uppercase border-b border-[rgba(244,241,234,0.08)] ${
                    isActive(item.href)
                      ? "text-[#2be3a0]"
                      : "text-[rgba(244,241,234,0.8)]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.href === "/queue" && pendingCount > 0 && (
                    <span className="text-[#ffc233]">{pendingCount} pending</span>
                  )}
                </Link>
              ))}
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-between py-2.5 font-tech text-[12px] tracking-[0.14em] uppercase text-[#ffb4ad] cursor-pointer"
              >
                <span>Logout</span>
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <>
              {PUBLIC_NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handlePublicAnchorClick(e, item.href)}
                  className="flex items-center justify-between py-2.5 font-tech text-[12px] tracking-[0.14em] uppercase border-b border-[rgba(244,241,234,0.08)] text-[rgba(244,241,234,0.8)]"
                >
                  <span>{item.label}</span>
                </Link>
              ))}
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between py-2.5 font-tech text-[12px] tracking-[0.14em] uppercase text-[#f2a352]"
              >
                <span>Login to Lead Desk</span>
                <span>→</span>
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
