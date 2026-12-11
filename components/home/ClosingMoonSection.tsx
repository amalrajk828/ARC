"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useIsDesktopViewport } from "@/components/home/SwipeCardDeck";
import WaterHero from "@/components/visual/WaterHero";

const CLOSING_TITLE: [string, string] = ["LET'S", "BUILD."];

interface ClosingMoonSectionProps {
  isAuthenticated: boolean;
}

export default function ClosingMoonSection({
  isAuthenticated,
}: ClosingMoonSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isDesktop = useIsDesktopViewport();
  const [copied, setCopied] = useState(false);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 88%", "start 10%"],
  });

  // Heading + reflection settle on pure #000 black first (0.14 -> 0.52),
  // then moon rises on further scroll (0.64 -> 0.98) while contact details appear in the moonlight (0.68 -> 0.96).
  const titleAlpha = useTransform(scrollYProgress, [0.14, 0.50], [0, 1]);
  const titleScale = useTransform(scrollYProgress, [0.14, 0.52], [0.92, 1]);
  const moonProgress = useTransform(scrollYProgress, [0.64, 0.98], [0, 1]);
  const copyOpacity = useTransform(scrollYProgress, [0.68, 0.96], [0, 1]);
  const copyY = useTransform(scrollYProgress, [0.68, 0.96], [22, 0]);
  const copyPointerEvents = useTransform(scrollYProgress, (v) =>
    v >= 0.68 ? "auto" : "none"
  );

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("amalrajk828@gmail.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts.
    }
  };

  return (
    <section
      ref={sectionRef}
      id="contact"
      aria-labelledby="h-close"
      className="relative bg-black"
    >
      <WaterHero
        variant="night"
        title={CLOSING_TITLE}
        twoRow={!isDesktop}
        twoRowAlign="staggered"
        horizon={0.27}
        baseline={0.37}
        className="h-[100svh] md:h-[100dvh]"
        moonProgress={prefersReducedMotion ? undefined : moonProgress}
        textAlpha={prefersReducedMotion ? undefined : titleAlpha}
        textScale={prefersReducedMotion ? undefined : titleScale}
        backdropOverlay={
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[5]"
            style={{
              background:
                "linear-gradient(180deg, #000000 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0.06) 40%, rgba(0,0,0,0.68) 58%, rgba(0,0,0,0.92) 82%, #000000 100%)",
            }}
          />
        }
      />

      <div className="relative z-30 -mt-[100svh] min-h-[100svh] md:-mt-[100dvh] md:min-h-[100dvh] flex flex-col justify-end pointer-events-none">
        <motion.div
          style={
            prefersReducedMotion
              ? undefined
              : {
                  opacity: copyOpacity,
                  y: copyY,
                  pointerEvents: copyPointerEvents,
                }
          }
          className="pointer-events-auto max-w-[1440px] w-full mx-auto px-[var(--g)] pt-[53svh] md:pt-[46dvh] [@media(max-height:780px)]:md:pt-[44dvh] pb-5 md:pb-8 will-change-transform"
        >
          <h2 id="h-close" className="sr-only">
            Let&apos;s build.
          </h2>

          <p className="arc-kicker mb-2 md:mb-3">
            <span className="arc-dot bg-[#9eb0c4]" />
            Start a project
          </p>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-3 md:mb-5 [@media(max-height:780px)]:md:mb-3">
            <a
              href="mailto:amalrajk828@gmail.com"
              className="font-sign normal-case text-[clamp(22px,4.2vw,52px)] [@media(max-height:780px)]:text-[clamp(22px,3.2vw,38px)] font-extrabold text-[#f4f1ea] leading-none hover:underline underline-offset-4 break-all sm:break-normal"
            >
              amalrajk828@gmail.com
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-3.5 py-2 border border-[rgba(244,241,234,0.36)] font-tech text-[11px] uppercase tracking-[0.14em] text-[#f4f1ea] hover:bg-[#f4f1ea] hover:text-[#0c0d0f] transition-colors cursor-pointer"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-7 gap-y-2 mb-5 md:mb-9 [@media(max-height:780px)]:md:mb-5 text-[#f4f1ea]">
            <a
              href="tel:+917594005431"
              className="inline-flex items-baseline gap-2.5 hover:underline underline-offset-4"
            >
              <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)]">
                Phone
              </span>
              <span className="font-sign text-[clamp(18px,2.4vw,28px)] [@media(max-height:780px)]:text-[22px] font-extrabold leading-none">
                7594005431
              </span>
            </a>

            <div className="inline-flex items-baseline gap-2.5">
              <span className="font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)]">
                Location
              </span>
              <span className="font-sign text-[clamp(18px,2.4vw,28px)] [@media(max-height:780px)]:text-[22px] font-extrabold leading-none">
                Malappuram, Kerala
              </span>
            </div>
          </div>

          <ul className="max-w-[54rem] grid grid-cols-1 sm:grid-cols-3 gap-3.5 md:gap-7">
            {isAuthenticated ? (
              <>
                <li className="border-t border-[rgba(244,241,234,0.34)] pt-2.5">
                  <span className="block font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.65)] mb-1">
                    Directory
                  </span>
                  <Link
                    href="/leads"
                    className="text-[16px] sm:text-[18px] font-medium text-[#f4f1ea] hover:underline"
                  >
                    Explore all leads →
                  </Link>
                </li>
                <li className="border-t border-[rgba(244,241,234,0.34)] pt-2.5">
                  <span className="block font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.65)] mb-1">
                    Human Gate
                  </span>
                  <Link
                    href="/queue"
                    className="text-[16px] sm:text-[18px] font-medium text-[#f4f1ea] hover:underline"
                  >
                    Email approval queue →
                  </Link>
                </li>
                <li className="border-t border-[rgba(244,241,234,0.34)] pt-2.5">
                  <span className="block font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.65)] mb-1">
                    Territory
                  </span>
                  <Link
                    href="/settings/search"
                    className="text-[16px] sm:text-[18px] font-medium text-[#f4f1ea] hover:underline"
                  >
                    Malappuram &amp; Kerala →
                  </Link>
                </li>
              </>
            ) : (
              <>
                <li className="border-t border-[rgba(244,241,234,0.34)] pt-2.5">
                  <span className="block font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.65)] mb-1">
                    Services
                  </span>
                  <a
                    href="#services"
                    className="text-[16px] sm:text-[18px] font-medium text-[#f4f1ea] hover:underline"
                  >
                    Responsive web &amp; SEO →
                  </a>
                </li>
                <li className="border-t border-[rgba(244,241,234,0.34)] pt-2.5">
                  <span className="block font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.65)] mb-1">
                    Plans
                  </span>
                  <a
                    href="#packages"
                    className="text-[16px] sm:text-[18px] font-medium text-[#f4f1ea] hover:underline"
                  >
                    View ARC packages →
                  </a>
                </li>
                <li className="border-t border-[rgba(244,241,234,0.34)] pt-2.5">
                  <span className="block font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.65)] mb-1">
                    Workspace
                  </span>
                  <Link
                    href="/login"
                    className="text-[16px] sm:text-[18px] font-medium text-[#f4f1ea] hover:underline"
                  >
                    Team login →
                  </Link>
                </li>
              </>
            )}
          </ul>

          <footer className="mt-5 md:mt-8 [@media(max-height:780px)]:md:mt-5 pt-4 md:pt-5 [@media(max-height:780px)]:md:pt-4 border-t border-[rgba(244,241,234,0.16)] flex flex-wrap items-baseline justify-between gap-4 text-[13px] text-[rgba(244,241,234,0.65)]">
            <p className="max-w-[68ch]">
              Website-development lead discovery, audit &amp; approval workspace for ARC Innovation. Every outreach email requires explicit human approval and includes opt-out protection.
            </p>
            <p className="font-tech text-[11px] tracking-[0.14em] uppercase text-[rgba(244,241,234,0.82)]">
              © 2026 ARC Innovation · Malappuram &amp; Kerala
            </p>
          </footer>
        </motion.div>
      </div>
    </section>
  );
}
