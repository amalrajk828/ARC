"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import SwipeCardDeck, {
  type SwipeCardDeckItem,
  useIsDesktopViewport,
} from "@/components/home/SwipeCardDeck";
import { formatInr } from "@/lib/format";
import type { PackagePricingConfig } from "@/lib/types";

const subscribeEmpty = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const MOBILE_PACKAGE_COLORS = [
  "#F2A452",
  "#4DA8F7",
  "#FF5C93",
  "#C5EB5A",
  "#FFC83D",
  "#FF7A66",
] as const;

interface PackagesRevealSectionProps {
  packages: PackagePricingConfig[];
  isAuthenticated: boolean;
}

export default function PackagesRevealSection({
  packages,
  isAuthenticated,
}: PackagesRevealSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isDesktop = useIsDesktopViewport();
  const isClient = useSyncExternalStore(
    subscribeEmpty,
    getClientSnapshot,
    getServerSnapshot
  );

  useEffect(() => {
    if (!isClient || !isDesktop || prefersReducedMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    const header = headerRef.current;
    const items = itemRefs.current.filter((el): el is HTMLLIElement =>
      Boolean(el)
    );
    if (!section || !header || items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(header, { autoAlpha: 0, y: 28 });
      gsap.set(items, { autoAlpha: 0, y: 32, scale: 0.96 });

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "top 20%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      // Heading first, then each package card one by one
      tl.to(header, {
        autoAlpha: 1,
        y: 0,
        duration: 1.2,
        ease: "power2.out",
      });

      items.forEach((item) => {
        tl.to(item, {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          duration: 0.75,
          ease: "power2.out",
        });
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [isClient, isDesktop, prefersReducedMotion]);

  const initialHiddenStyle =
    isDesktop && !prefersReducedMotion
      ? { opacity: 0, visibility: "hidden" as const }
      : undefined;

  const visiblePackages = packages.slice(0, 6);

  const mobilePackageCards: SwipeCardDeckItem[] = visiblePackages.map(
    (pkg, idx) => {
      const cardBg = MOBILE_PACKAGE_COLORS[idx % MOBILE_PACKAGE_COLORS.length];
      const formattedPrice = formatInr(pkg.startingPriceInr, pkg.quoteManually);
      return {
        key: pkg.slug,
        label: pkg.name,
        cardBg,
        renderContent: (inkClass) => (
          <div>
            <h3
              className={`font-sign text-[26px] font-extrabold leading-[1.05] ${inkClass} mb-2.5`}
            >
              {pkg.name}
            </h3>
            <span
              className={`block font-sign text-[48px] font-extrabold leading-none ${inkClass} mb-4`}
            >
              {formattedPrice}
            </span>
            <p className={`text-[15px] font-medium leading-[1.52] ${inkClass}`}>
              {pkg.tagline}
            </p>
          </div>
        ),
      };
    }
  );

  return (
    <section
      ref={sectionRef}
      id="packages"
      aria-labelledby="h-pricing"
      className="bg-black max-w-[1440px] mx-auto px-[var(--g)] pt-10 sm:pt-16 pb-16 sm:pb-24 grid grid-cols-1 lg:grid-cols-12 gap-10 overflow-x-clip"
    >
      <div
        ref={headerRef}
        style={initialHiddenStyle}
        className="lg:col-span-4 will-change-transform"
      >
        <h2
          id="h-pricing"
          className="font-sans text-[clamp(28px,2.8vw,42px)] font-medium tracking-[-0.015em] text-[#f4f1ea]"
        >
          ARC Packages
        </h2>
        <p className="mt-3 text-[15.5px] text-[rgba(244,241,234,0.78)] leading-[1.6]">
          Clear INR starting prices mapped automatically from detected website gaps. Custom web apps and full redesigns are quoted manually.
        </p>
        <div className="mt-6">
          {isAuthenticated ? (
            <Link href="/settings/pricing" className="arc-action-link">
              Configure pricing &amp; daily cap
            </Link>
          ) : (
            <a href="#contact" className="arc-action-link">
              Start your website project
            </a>
          )}
        </div>
      </div>

      {!isDesktop ? (
        <div className="lg:col-span-8">
          <SwipeCardDeck
            items={mobilePackageCards}
            heightClass="h-[272px]"
            ariaLabel="Website packages"
          />
        </div>
      ) : (
        <ol className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-x-7 gap-y-8">
          {visiblePackages.map((pkg, idx) => (
            <li
              key={pkg.slug}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              style={initialHiddenStyle}
              className="border-t border-[rgba(244,241,234,0.36)] pt-5 will-change-transform"
            >
              <span className="block font-sign text-[32px] font-extrabold text-[#f4f1ea] leading-none mb-3">
                {formatInr(pkg.startingPriceInr, pkg.quoteManually)}
              </span>
              <b className="block text-[18px] font-medium text-[#f4f1ea] leading-snug">
                {pkg.name}
              </b>
              <span className="block mt-1.5 text-[14px] text-[rgba(244,241,234,0.72)] leading-[1.5]">
                {pkg.tagline}
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
