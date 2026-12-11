"use client";

import React, { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Bot, Search, Sparkles, Wrench } from "lucide-react";
import SwipeCardDeck, {
  type SwipeCardDeckItem,
  useIsDesktopViewport,
} from "@/components/home/SwipeCardDeck";
import {
  ADDITIONAL_SERVICES,
  PRICING_SCOPE_DISCLAIMER,
} from "@/lib/constants";

const subscribeEmpty = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

const SERVICE_ICONS = [Search, Sparkles, Wrench, Bot] as const;

const MOBILE_SERVICE_COLORS = [
  "#4DD4E8",
  "#FF5C93",
  "#A78BFA",
  "#4ADE9A",
] as const;

interface AdditionalServicesSectionProps {
  isAuthenticated: boolean;
}

export default function AdditionalServicesSection({
  isAuthenticated,
}: AdditionalServicesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLLIElement | null)[]>([]);
  const noteRef = useRef<HTMLParagraphElement>(null);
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
    const note = noteRef.current;
    if (!section || !header || items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.set(header, { autoAlpha: 0, y: 28 });
      gsap.set(items, { autoAlpha: 0, y: 30, scale: 0.96 });
      if (note) {
        gsap.set(note, { autoAlpha: 0, y: 16 });
      }

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 88%",
          end: "top 24%",
          scrub: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.to(header, {
        autoAlpha: 1,
        y: 0,
        duration: 1.0,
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

      if (note) {
        tl.to(note, {
          autoAlpha: 1,
          y: 0,
          duration: 0.7,
          ease: "power2.out",
        });
      }
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [isClient, isDesktop, prefersReducedMotion]);

  const initialHiddenStyle =
    isDesktop && !prefersReducedMotion
      ? { opacity: 0, visibility: "hidden" as const }
      : undefined;

  const mobileServiceCards: SwipeCardDeckItem[] = ADDITIONAL_SERVICES.map(
    (service, idx) => {
      const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
      const cardBg = MOBILE_SERVICE_COLORS[idx % MOBILE_SERVICE_COLORS.length];
      return {
        key: service.slug,
        label: service.title,
        cardBg,
        renderContent: (inkClass, badgeClass) => (
          <div className="h-full flex flex-col justify-between">
            <div className="flex items-start justify-between gap-3">
              <h3
                className={`font-sign text-[28px] font-extrabold leading-[1.04] ${inkClass}`}
              >
                {service.title}
              </h3>
              <span
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border shrink-0 ${badgeClass}`}
                aria-hidden="true"
              >
                <Icon className="w-5 h-5" strokeWidth={2.2} />
              </span>
            </div>

            <div>
              <span
                className={`block font-sign text-[48px] font-extrabold leading-none ${inkClass}`}
              >
                {service.priceLabel}
              </span>
              <span
                className={`block mt-2.5 font-tech text-[12px] font-semibold uppercase tracking-[0.14em] ${inkClass}`}
              >
                {service.billingLabel}
              </span>
            </div>
          </div>
        ),
      };
    }
  );

  return (
    <section
      ref={sectionRef}
      id="additional-services"
      aria-labelledby="h-additional-services"
      className="bg-black max-w-[1440px] mx-auto px-[var(--g)] pt-4 sm:pt-8 pb-16 sm:pb-24 overflow-x-clip"
    >
      <div className="border-t border-[rgba(244,241,234,0.14)] pt-12 sm:pt-16 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div
          ref={headerRef}
          style={initialHiddenStyle}
          className="lg:col-span-4 will-change-transform"
        >
          <p className="arc-kicker mb-2.5">
            <span className="arc-dot bg-[#f2a352]" />
            Ongoing Growth &amp; Care
          </p>
          <h2
            id="h-additional-services"
            className="font-sans text-[clamp(28px,2.8vw,42px)] font-medium tracking-[-0.015em] text-[#f4f1ea]"
          >
            Additional services
          </h2>
          <p className="mt-3 text-[15.5px] text-[rgba(244,241,234,0.78)] leading-[1.6]">
            Monthly SEO &amp; AI-search retainers, proactive maintenance, and custom workflow automation built to scale alongside your website.
          </p>
          <div className="mt-6">
            {isAuthenticated ? (
              <Link href="/settings/pricing" className="arc-action-link">
                Configure pricing &amp; daily cap
              </Link>
            ) : (
              <a href="#contact" className="arc-action-link">
                Discuss custom retainers
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-8">
          {!isDesktop ? (
            <SwipeCardDeck
              items={mobileServiceCards}
              heightClass="h-[246px]"
              ariaLabel="Additional services"
            />
          ) : (
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-5 sm:gap-6">
              {ADDITIONAL_SERVICES.map((service, idx) => {
                const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
                return (
                  <li
                    key={service.slug}
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    style={{
                      ...initialHiddenStyle,
                      background: service.surfaceTint,
                      borderColor: service.borderTint,
                    }}
                    className="rounded-xl border p-6 flex flex-col justify-between will-change-transform"
                  >
                    <div className="flex items-start justify-between gap-3 mb-5">
                      <h3 className="text-[19px] sm:text-[20px] font-semibold text-white leading-snug">
                        {service.title}
                      </h3>
                      <span
                        className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-white/15 bg-black/30 shrink-0"
                        style={{ color: service.accentHex }}
                        aria-hidden="true"
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                    </div>

                    <div>
                      <span className="block font-sign text-[36px] sm:text-[40px] font-extrabold text-white leading-none">
                        {service.priceLabel}
                      </span>
                      <span className="inline-flex items-center gap-2 mt-2.5 font-tech text-[11.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.78)]">
                        <span
                          className="arc-dot"
                          style={{ backgroundColor: service.accentHex }}
                        />
                        {service.billingLabel}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          <p
            ref={noteRef}
            style={initialHiddenStyle}
            className="mt-7 text-[13.5px] leading-[1.6] text-[rgba(244,241,234,0.62)] will-change-transform"
          >
            {PRICING_SCOPE_DISCLAIMER}
          </p>
        </div>
      </div>
    </section>
  );
}
