"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Cpu,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Zap,
  type LucideIcon,
} from "lucide-react";
import SwipeCardDeck, {
  type SwipeCardDeckItem,
  useIsDesktopViewport,
} from "@/components/home/SwipeCardDeck";
import WaterHero from "@/components/visual/WaterHero";

const HERO_TITLE: [string, string] = ["ARC", "LEAD DESK"];
const MID_HEADING = "MORE THAN JUST A WEBSITE.";

interface CapabilityItem {
  code: string;
  headline: string;
  body: string;
  color: string;
  cardBg: string;
  cardLightInk?: boolean;
  Icon: LucideIcon;
}

const CAPABILITIES: readonly CapabilityItem[] = [
  {
    code: "01 — MODERN UI/UX DESIGN",
    headline: "First Impressions Matter.",
    body: "Clean, modern, and visually engaging designs that reflect your brand identity and make every interaction feel effortless.",
    color: "#f2a352",
    cardBg: "#FFAB40",
    Icon: Sparkles,
  },
  {
    code: "02 — SEO OPTIMIZATION",
    headline: "Get Found on Google.",
    body: "Search-engine-friendly structure, optimized metadata, clean URLs, and technical SEO practices to help your website improve its visibility in search results.",
    color: "#38a6ff",
    cardBg: "#009688",
    cardLightInk: true,
    Icon: Search,
  },
  {
    code: "03 — GEO OPTIMIZATION",
    headline: "Be Ready for AI-Powered Search.",
    body: "Structure your website content to improve its discoverability and accessibility across AI-powered search experiences and answer engines.",
    color: "#ff3d81",
    cardBg: "#FFC107",
    Icon: Cpu,
  },
  {
    code: "04 — MOBILE-FIRST RESPONSIVENESS",
    headline: "Perfect on Every Screen.",
    body: "Seamless experiences across smartphones, tablets, laptops, and desktops. Your website looks and works great everywhere.",
    color: "#2be3a0",
    cardBg: "#A5D6A7",
    Icon: Smartphone,
  },
  {
    code: "05 — SPEED & PERFORMANCE",
    headline: "Fast Websites. Better Experiences.",
    body: "Optimized assets, efficient code, and performance-focused development for faster loading and smoother browsing.",
    color: "#ffc233",
    cardBg: "#FF7043",
    Icon: Zap,
  },
  {
    code: "06 — SECURITY & RELIABILITY",
    headline: "Built with Confidence.",
    body: "HTTPS, secure development practices, reliable hosting configuration, and scalable architecture to support your business as it grows.",
    color: "#ff6a5e",
    cardBg: "#FFAB40",
    Icon: ShieldCheck,
  },
];

const CAPABILITY_DECK_ITEMS: readonly SwipeCardDeckItem[] = CAPABILITIES.map(
  (item) => {
    const [num, categoryLabel] = item.code.split(" — ");
    const { headline, body, cardBg, cardLightInk, Icon } = item;
    return {
      key: item.code,
      label: categoryLabel ?? headline,
      cardBg,
      cardLightInk,
      renderContent: (inkClass, badgeClass) => (
        <div>
          <div className="flex items-start justify-between gap-3 mb-4">
            <span
              className={`font-sign text-[52px] font-extrabold leading-none ${inkClass} tracking-tight`}
            >
              {num}
            </span>
            <span
              className={`inline-flex items-center justify-center w-10 h-10 rounded-full border shrink-0 ${badgeClass}`}
              aria-hidden="true"
            >
              <Icon className="w-5 h-5" strokeWidth={2.2} />
            </span>
          </div>

          <p
            className={`font-tech text-[11px] font-semibold uppercase tracking-[0.16em] ${inkClass} mb-2`}
          >
            {categoryLabel}
          </p>

          <h3
            className={`font-sign text-[27px] font-extrabold leading-[1.02] ${inkClass} mb-2.5`}
          >
            {headline}
          </h3>

          <p className={`text-[14.5px] font-medium leading-[1.5] ${inkClass}`}>
            {body}
          </p>
        </div>
      ),
    };
  }
);

function CapabilityCardContent({
  item,
  compact = false,
}: {
  item: CapabilityItem;
  compact?: boolean;
}) {
  const { code, headline, body, color, Icon } = item;
  return (
    <div>
      <div
        className={`flex items-center justify-between gap-2.5 ${
          compact ? "mb-2.5 [@media(max-height:780px)]:mb-1.5" : "mb-3.5"
        }`}
      >
        <p className="arc-kicker !text-[#e4e4e7]">
          <span className="arc-dot" style={{ backgroundColor: color }} />
          {code}
        </p>
        <span
          className="inline-flex items-center justify-center w-8 h-8 rounded-[4px] border border-white/20 bg-black/25 shrink-0"
          style={{ color }}
          aria-hidden="true"
        >
          <Icon className="w-4 h-4" />
        </span>
      </div>
      <h3
        className={`font-sign font-extrabold text-white leading-[1.0] ${
          compact
            ? "text-[26px] lg:text-[31px] mb-2 [@media(max-height:780px)]:text-[21px] [@media(max-height:780px)]:mb-1.5"
            : "text-[30px] sm:text-[34px] mb-2.5"
        }`}
      >
        {headline}
      </h3>
      <p
        className={`text-[#d4d4d8] ${
          compact
            ? "text-[13.5px] lg:text-[14.5px] leading-[1.52] [@media(max-height:780px)]:text-[12.5px] [@media(max-height:780px)]:leading-[1.42]"
            : "text-[14.5px] sm:text-[15px] leading-[1.6]"
        }`}
      >
        {body}
      </p>
    </div>
  );
}

function MobileScrollBlock({
  children,
  className,
  scaleFrom = 1,
  yFrom = 24,
}: {
  children: React.ReactNode;
  className?: string;
  scaleFrom?: number;
  yFrom?: number;
}) {
  const blockRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: blockRef,
    offset: ["start 95%", "start 72%"],
  });
  const opacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [yFrom, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [scaleFrom, 1]);

  return (
    <motion.div
      ref={blockRef}
      style={{ opacity, y, scale }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function HeroCopy({
  interactive,
  compactMobile = false,
}: {
  interactive: boolean;
  compactMobile?: boolean;
}) {
  return (
    <div className="max-w-[740px] mx-auto flex flex-col items-center">
      <p
        className={`font-tech text-[11px] sm:text-[12px] uppercase tracking-[0.22em] text-white/75 ${
          compactMobile
            ? "mb-2 [@media(max-height:700px)]:mb-1 [@media(max-height:600px)]:mb-0.5"
            : "mb-2.5 sm:mb-3.5"
        }`}
      >
        ARC INNOVATION
      </p>
      <h2 className="text-[24px] sm:text-[clamp(28px,5.5dvh,46px)] font-bold text-white leading-[1.12] tracking-[-0.02em]">
        You Run the Business.
        <br />
        I&apos;ll Build Your Website.
      </h2>
      <p
        className={`text-[14.5px] sm:text-[clamp(15px,2.2dvh,18px)] text-[#d4d4d8] max-w-[600px] leading-[1.55] ${
          compactMobile
            ? "mt-2.5 [@media(max-height:700px)]:mt-1.5 [@media(max-height:600px)]:mt-1 [@media(max-height:600px)]:leading-[1.42]"
            : "mt-3 sm:mt-3.5"
        }`}
      >
        Modern websites. Responsive designs. SEO &amp; GEO optimization. Everything your business needs to grow online.
      </p>
      <a
        href="#contact"
        tabIndex={interactive ? 0 : -1}
        className={`inline-flex items-center justify-center rounded-[3px] bg-[#f2a352] hover:bg-[#f6b46b] text-[#0c0d0f] text-[14.5px] sm:text-[15px] font-semibold ${
          compactMobile
            ? "mt-4 [@media(max-height:700px)]:mt-3 [@media(max-height:600px)]:mt-2.5 px-6 py-3 [@media(max-height:700px)]:py-2.5 [@media(max-height:600px)]:py-2"
            : "mt-5 sm:mt-[clamp(18px,2.8dvh,28px)] px-6 sm:px-7 py-3 sm:py-3.5"
        }`}
      >
        Let&apos;s Build Your Website →
      </a>
    </div>
  );
}

const DESKTOP_GSAP_START = 0.115;
const DESKTOP_SERVICES_ANCHOR = 0.46;

function DesktopUnifiedShowcase({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const trackRef = useRef<HTMLElement>(null);
  const labelOutRef = useRef<HTMLDivElement>(null);
  const introOutRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const midOut = useMotionValue(1);
  const sunsetMv = useMotionValue(0);
  const [heroVisible, setHeroVisible] = useState(true);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const id = requestAnimationFrame(() => {
      setHeroVisible(scrollYProgress.get() < 0.031);
    });
    return () => cancelAnimationFrame(id);
  }, [scrollYProgress]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextVisible = latest < 0.031;
    setHeroVisible((prev) => (prev === nextVisible ? prev : nextVisible));
  });

  // Single GSAP timeline after "MORE THAN JUST A WEBSITE." arrives on horizon:
  // Sunset runs concurrently with 1-by-1 content (label -> paragraph -> 01-03 -> 04-06) so content is lit by sunset glow,
  // then completes to #000 black after 04-06 hold before fading cleanly into Packages.
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const track = trackRef.current;
    const labelOut = labelOutRef.current;
    const introOut = introOutRef.current;
    const cards = cardRefs.current.filter((el): el is HTMLElement => Boolean(el));
    if (!track || cards.length !== 6) return;

    const [c1, c2, c3, c4, c5, c6] = cards;
    let active = true;

    const ctx = gsap.context(() => {
      const midOutProxy = { value: 1 };
      const sunsetProxy = { value: 0 };
      const outroTargets = [
        c4,
        c5,
        c6,
        ...(introOut ? [introOut] : []),
        ...(labelOut ? [labelOut] : []),
      ];

      gsap.set(cards, { autoAlpha: 0, y: 32, scale: 0.96 });
      if (labelOut) {
        gsap.set(labelOut, { autoAlpha: 0, y: 14 });
      }
      if (introOut) {
        gsap.set(introOut, { autoAlpha: 0, y: 16 });
      }
      midOut.set(1);
      sunsetMv.set(0);

      const getStartY = () => {
        const top = track.getBoundingClientRect().top + window.scrollY;
        const maxTravel = Math.max(1, track.offsetHeight - window.innerHeight);
        return Math.round(top + maxTravel * DESKTOP_GSAP_START);
      };
      const getEndY = () => {
        const top = track.getBoundingClientRect().top + window.scrollY;
        return Math.round(top + track.offsetHeight - window.innerHeight);
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: track,
          start: getStartY,
          end: getEndY,
          scrub: 1,
          invalidateOnRefresh: true,
          onUpdate: () => {
            midOut.set(midOutProxy.value);
            sunsetMv.set(sunsetProxy.value);
          },
        },
      });

      // Brief beat as sunset starts right after heading, then content appears 1 by 1 in the sunset light
      tl.to({}, { duration: 0.5 });

      if (labelOut) {
        tl.to(labelOut, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }).to(
          {},
          { duration: 0.25 }
        );
      }
      if (introOut) {
        tl.to(introOut, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power2.out" }).to(
          {},
          { duration: 0.45 }
        );
      }

      tl.to(c1, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power2.out" })
        .to({}, { duration: 0.6 })
        .to(c2, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power2.out" })
        .to({}, { duration: 0.6 })
        .to(c3, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power2.out" })
        .to({}, { duration: 3.8 });

      const holdAEnd = tl.duration();

      tl.to([c1, c2, c3], {
        autoAlpha: 0,
        y: -18,
        duration: 0.9,
        stagger: 0,
        ease: "power2.in",
      })
        .to({}, { duration: 0.75 })
        .to(c4, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power2.out" })
        .to({}, { duration: 0.6 })
        .to(c5, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power2.out" })
        .to({}, { duration: 0.6 })
        .to(c6, { autoAlpha: 1, y: 0, scale: 1, duration: 0.9, ease: "power2.out" })
        // Hold ~1 full screen after Card 06 appears
        .to({}, { duration: 3.4 });

      const holdBEnd = tl.duration();

      // Dusk fades to #000 black, then heading, label, paragraph & cards 04–06 exit together cleanly on black
      tl.to({}, { duration: 1.75 })
        .addLabel("outro", "-=0.75")
        .to(
          outroTargets,
          {
            autoAlpha: 0,
            y: -14,
            duration: 1.15,
            stagger: 0,
            ease: "power2.in",
          },
          "outro"
        )
        .to(
          midOutProxy,
          {
            value: 0,
            duration: 1.15,
            ease: "power2.in",
          },
          "outro"
        );

      // Continuous sunset progress aligned with the reveals:
      // 0 -> 0.54 (sun lowers & casts warm sunset light through 01-03), 0.54 -> 0.72 (crimson dusk through 04-06), 0.72 -> 1.0 (#000)
      tl.to(sunsetProxy, { value: 0.54, duration: holdAEnd, ease: "none" }, 0)
        .to(
          sunsetProxy,
          { value: 0.72, duration: holdBEnd - holdAEnd, ease: "none" },
          holdAEnd
        )
        .to(sunsetProxy, { value: 1, duration: 1.75, ease: "none" }, holdBEnd);
    }, trackRef);

    document.fonts?.ready
      ?.then(() => {
        if (active) ScrollTrigger.refresh();
      })
      .catch(() => {});

    return () => {
      active = false;
      midOut.set(1);
      sunsetMv.set(0);
      ctx.revert();
    };
  }, [midOut, sunsetMv]);

  // 960dvh track = 860dvh travel:
  // Hero/Arc split + mid heading arrive first (0 -> 0.11) -> Sunset light + 1-by-1 content reveal (0.115 -> 1.0)
  const copyOpacity = useTransform(scrollYProgress, [0, 0.031], [1, 0]);
  const copyY = useTransform(scrollYProgress, [0, 0.031], [0, 22]);
  const copyVisibility = useTransform(scrollYProgress, (v) =>
    v >= 0.031 ? "hidden" : "visible"
  );
  const copyPointerEvents = useTransform(scrollYProgress, (v) =>
    v < 0.031 ? "auto" : "none"
  );

  // "ARC" (left) and "LEAD DESK" (right) + reflection scale up & part outward early
  const textScale = useTransform(scrollYProgress, [0, 0.11], [1, 2.5]);
  const textDrift = useTransform(scrollYProgress, [0, 0.11], [0, 0.17]);
  const textAlpha = useTransform(scrollYProgress, [0.065, 0.11], [1, 0]);

  // "MORE THAN JUST A WEBSITE." reveals over the sunset horizon first (0.048 -> 0.105)
  const midInAlpha = useTransform(scrollYProgress, [0.048, 0.105], [0, 1]);
  const midAlpha = useTransform(
    [midInAlpha, midOut],
    (latest: number[]) => latest[0] * latest[1]
  );
  const midScale = useTransform(scrollYProgress, [0.048, 0.105], [0.82, 1]);

  // Dim and bottom gradient sit strictly at z-[5], BEHIND cards (z-[25])
  const heroGradientOpacity = useTransform(scrollYProgress, [0.02, 0.07], [1, 0]);
  const uniformDimOpacity = useTransform(scrollYProgress, [0.12, 0.2], [0, 0.28]);

  return (
    <section
      ref={trackRef}
      aria-label="ARC Innovation hero and capabilities showcase"
      className="relative bg-black md:h-[960dvh]"
    >
      {/* Navbar "What we bring" target lands during 01–03 hold with label, heading & paragraph visible */}
      <span
        id="services"
        aria-hidden="true"
        className="pointer-events-none absolute left-0 w-px h-px"
        style={{ top: `calc((100% - 100dvh) * ${DESKTOP_SERVICES_ANCHOR})` }}
      />

      <div className="sticky top-0 h-[100dvh] overflow-hidden">
        <WaterHero
          title={HERO_TITLE}
          midTitle={MID_HEADING}
          horizon={0.27}
          baseline={0.37}
          className="h-[100dvh]"
          textScale={textScale}
          textDrift={textDrift}
          textAlpha={textAlpha}
          midScale={midScale}
          midAlpha={midAlpha}
          sunsetProgress={sunsetMv}
          backdropOverlay={
            <div className="pointer-events-none absolute inset-0 z-[5]">
              <motion.div
                aria-hidden="true"
                style={{ opacity: heroGradientOpacity }}
                className="pointer-events-none absolute inset-0"
              >
                <div
                  className="w-full h-full"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0) 46%, rgba(0,0,0,0.22) 64%, rgba(0,0,0,0.68) 84%, rgba(0,0,0,0.92) 100%)",
                  }}
                />
              </motion.div>

              {/* Soft uniform black dim BEHIND heading, paragraph & cards (max 30% black, zero blue tint) */}
              <motion.div
                aria-hidden="true"
                style={{ opacity: uniformDimOpacity }}
                className="pointer-events-none absolute inset-0 bg-black will-change-transform"
              />
            </div>
          }
          middleLayer={
            <div className="pointer-events-none absolute inset-0 z-[25]">
              {/* Top-left Label cleanly below 53px navbar */}
              <div className="max-w-[1440px] w-full mx-auto px-[var(--g)] pt-[64px] [@media(max-height:780px)]:pt-[58px]">
                <div
                  ref={labelOutRef}
                  style={{ opacity: 0, visibility: "hidden" }}
                  className="will-change-transform"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="arc-kicker">
                      <span className="arc-dot bg-[#f2a352]" />
                      What we bring to your business
                    </p>
                    {isAuthenticated && (
                      <Link
                        href="/leads"
                        className="pointer-events-auto arc-action-link"
                      >
                        Inspect all leads
                      </Link>
                    )}
                  </div>
                </div>
                <h2 className="sr-only">More than just a website.</h2>
              </div>

              {/* Centered Paragraph directly below "MORE THAN JUST A WEBSITE." & clear of its reflection */}
              <div
                ref={introOutRef}
                style={{ opacity: 0, visibility: "hidden" }}
                className="pointer-events-none absolute inset-x-0 top-[41dvh] [@media(max-height:780px)]:top-[35dvh] px-[var(--g)] flex justify-center will-change-transform"
              >
                <p
                  style={{ textShadow: "0 2px 12px rgba(0,0,0,0.8)" }}
                  className="max-w-[640px] text-center font-medium text-[15px] lg:text-[16px] [@media(max-height:780px)]:text-[13px] text-white leading-[1.52] [@media(max-height:780px)]:leading-[1.4]"
                >
                  We don&apos;t just build websites. We create digital experiences that help your business look professional, reach more people, and turn visitors into customers.
                </p>
              </div>

              {/* Bottom Full-Width Row of 3 Equal Columns — sits at least 18dvh above bottom edge */}
              <div className="pointer-events-none absolute inset-x-0 bottom-[18dvh] px-4 sm:px-7 lg:px-10">
                <div className="max-w-[1440px] w-full mx-auto grid items-end">
                  {/* Group A: Cards 01–03 */}
                  <div className="col-start-1 row-start-1 grid grid-cols-3 gap-5 lg:gap-8">
                    {CAPABILITIES.slice(0, 3).map((item, idx) => (
                      <article
                        key={item.code}
                        ref={(el) => {
                          cardRefs.current[idx] = el;
                        }}
                        style={{ opacity: 0, visibility: "hidden" }}
                        className="border-t border-[rgba(244,241,234,0.34)] pt-4 [@media(max-height:780px)]:pt-2.5 flex flex-col justify-between will-change-transform"
                      >
                        <CapabilityCardContent item={item} compact />
                      </article>
                    ))}
                  </div>

                  {/* Group B: Cards 04–06 share the exact same 3 columns */}
                  <div className="col-start-1 row-start-1 grid grid-cols-3 gap-5 lg:gap-8">
                    {CAPABILITIES.slice(3, 6).map((item, idx) => (
                      <article
                        key={item.code}
                        ref={(el) => {
                          cardRefs.current[idx + 3] = el;
                        }}
                        style={{ opacity: 0, visibility: "hidden" }}
                        className="border-t border-[rgba(244,241,234,0.34)] pt-4 [@media(max-height:780px)]:pt-2.5 flex flex-col justify-between will-change-transform"
                      >
                        <CapabilityCardContent item={item} compact />
                      </article>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          }
        >
          {/* Layer 3 (Front DOM): Hero copy & CTA — reaches opacity: 0 & visibility: hidden strictly early */}
          <div className="relative z-30 w-full pt-[43dvh] sm:pt-[52dvh] pb-7 sm:pb-10 px-5 sm:px-8 flex flex-col items-center text-center">
            <motion.div
              aria-hidden={!heroVisible}
              style={{
                opacity: copyOpacity,
                y: copyY,
                visibility: copyVisibility,
                pointerEvents: copyPointerEvents,
              }}
              className="will-change-transform"
            >
              <HeroCopy interactive={heroVisible} />
            </motion.div>
          </div>
        </WaterHero>
      </div>
    </section>
  );
}

function MobileCapabilitiesSection({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <section
      id="services"
      className="bg-black max-w-[1440px] mx-auto px-[var(--g)] pt-12 pb-16 overflow-x-clip"
    >
      <div className="max-w-[640px] mx-auto mb-10 text-center">
        <MobileScrollBlock yFrom={18}>
          <p className="arc-kicker mb-3 justify-center">
            <span className="arc-dot bg-[#f2a352]" />
            What we bring to your business
          </p>
        </MobileScrollBlock>
        <MobileScrollBlock scaleFrom={0.85} yFrom={22}>
          <h2 className="font-sign text-[clamp(34px,9.5vw,52px)] font-extrabold leading-[0.94] uppercase bg-gradient-to-b from-[#fbf8f1] to-[#c8c4bc] bg-clip-text text-transparent">
            More than just a website.
          </h2>
        </MobileScrollBlock>
        <MobileScrollBlock yFrom={20}>
          <p className="mt-4 text-[15.5px] text-[#d4d4d8] max-w-[640px] mx-auto leading-[1.58]">
            We don&apos;t just build websites. We create digital experiences that help your business look professional, reach more people, and turn visitors into customers.
          </p>
        </MobileScrollBlock>
      </div>

      <SwipeCardDeck
        items={CAPABILITY_DECK_ITEMS}
        heightClass="h-[338px]"
        ariaLabel="Capability cards"
      />

      {isAuthenticated && (
        <MobileScrollBlock yFrom={24}>
          <div className="mt-10 pt-6 border-t border-[rgba(244,241,234,0.14)] text-center">
            <Link href="/leads" className="arc-action-link">
              Inspect all leads
            </Link>
          </div>
        </MobileScrollBlock>
      )}
    </section>
  );
}

function ReducedMotionCapabilitiesSection({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  return (
    <section
      id="services"
      className="bg-black max-w-[1440px] mx-auto px-[var(--g)] pt-12 sm:pt-16 pb-16 sm:pb-24"
    >
      <div className="max-w-[640px] mx-auto mb-12 text-center">
        <p className="arc-kicker mb-3 justify-center">
          <span className="arc-dot bg-[#f2a352]" />
          What we bring to your business
        </p>
        <h2 className="font-sign text-[clamp(38px,5.2vw,74px)] font-extrabold leading-[0.94] uppercase bg-gradient-to-b from-[#fbf8f1] to-[#c8c4bc] bg-clip-text text-transparent">
          More than just a website.
        </h2>
        <p className="mt-4 text-[16px] text-[#d4d4d8] max-w-[640px] mx-auto leading-[1.58]">
          We don&apos;t just build websites. We create digital experiences that help your business look professional, reach more people, and turn visitors into customers.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {CAPABILITIES.map((item) => (
          <article
            key={item.code}
            className="border-t border-[rgba(244,241,234,0.22)] pt-6 flex flex-col justify-between"
          >
            <CapabilityCardContent item={item} />
          </article>
        ))}
      </div>

      {isAuthenticated && (
        <div className="mt-10 pt-6 border-t border-[rgba(244,241,234,0.14)] text-center">
          <Link href="/leads" className="arc-action-link">
            Inspect all leads
          </Link>
        </div>
      )}
    </section>
  );
}

function MobileHeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [heroVisible, setHeroVisible] = useState(true);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const visible = latest < 0.34;
    if (visible !== heroVisible) {
      setHeroVisible(visible);
    }
  });

  // Pin mobile Hero during sunset so the page only moves downward after sun sets into #000 black
  const mobileCopyOpacity = useTransform(scrollYProgress, [0.05, 0.34], [1, 0]);
  const mobileCopyY = useTransform(scrollYProgress, [0.05, 0.34], [0, 18]);
  const mobileCopyVisibility = useTransform(scrollYProgress, (v) =>
    v >= 0.34 ? "hidden" : "visible"
  );
  const mobileCopyPointerEvents = useTransform(scrollYProgress, (v) =>
    v < 0.34 ? "auto" : "none"
  );

  const mobileSunset = useTransform(scrollYProgress, [0.08, 0.85], [0, 1]);

  return (
    <section
      ref={heroRef}
      aria-label="ARC Innovation mobile hero"
      className="relative bg-black h-[220svh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <WaterHero
          title={HERO_TITLE}
          twoRow
          horizon={0.27}
          baseline={0.37}
          className="h-[100svh] min-h-[100svh]"
          sunsetProgress={mobileSunset}
          backdropOverlay={
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5]"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0) 46%, rgba(0,0,0,0.22) 64%, rgba(0,0,0,0.68) 84%, #000000 100%)",
              }}
            />
          }
        >
          <div
            style={{ paddingBottom: "calc(12vh + env(safe-area-inset-bottom))" }}
            className="relative z-30 w-full px-5 flex flex-col items-center text-center"
          >
            <motion.div
              aria-hidden={!heroVisible}
              style={{
                opacity: mobileCopyOpacity,
                y: mobileCopyY,
                visibility: mobileCopyVisibility,
                pointerEvents: mobileCopyPointerEvents,
              }}
              className="will-change-transform"
            >
              <HeroCopy interactive={heroVisible} compactMobile />
            </motion.div>
          </div>
        </WaterHero>
      </div>
    </section>
  );
}

export default function HeroCapabilitiesTransition({
  isAuthenticated,
}: {
  isAuthenticated: boolean;
}) {
  const prefersReducedMotion = useReducedMotion() ?? false;
  const isDesktop = useIsDesktopViewport();

  // Reduced motion: no pinning, no zoom/drift, static hero and capabilities
  if (prefersReducedMotion) {
    return (
      <>
        <WaterHero
          title={HERO_TITLE}
          twoRow={!isDesktop}
          horizon={0.27}
          baseline={0.37}
          className="min-h-[100svh] md:min-h-[100dvh]"
          backdropOverlay={
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-[5]"
              style={{
                background:
                  "linear-gradient(180deg, rgba(0,0,0,0) 46%, rgba(0,0,0,0.22) 64%, rgba(0,0,0,0.68) 84%, #000000 100%)",
              }}
            />
          }
        >
          <div
            style={
              !isDesktop
                ? { paddingBottom: "calc(12vh + env(safe-area-inset-bottom))" }
                : undefined
            }
            className="relative z-30 w-full md:pt-[52dvh] md:pb-10 px-5 sm:px-8 flex flex-col items-center text-center"
          >
            <div className="pointer-events-auto">
              <HeroCopy interactive compactMobile={!isDesktop} />
            </div>
          </div>
        </WaterHero>
        <ReducedMotionCapabilitiesSection isAuthenticated={isAuthenticated} />
      </>
    );
  }

  // Mobile (< 768px): unpinned scroll sunset + swipe card stack
  if (!isDesktop) {
    return (
      <>
        <MobileHeroSection />
        <MobileCapabilitiesSection isAuthenticated={isAuthenticated} />
      </>
    );
  }

  return <DesktopUnifiedShowcase isAuthenticated={isAuthenticated} />;
}
