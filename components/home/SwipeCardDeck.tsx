"use client";

import React, {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from "framer-motion";

const subscribeDesktop = (callback: () => void) => {
  const mq = window.matchMedia("(min-width: 768px)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
};

const getDesktopSnapshot = () =>
  window.matchMedia("(min-width: 768px)").matches;
const getDesktopServerSnapshot = () => true;

/** Returns true for viewports >= 768px (tablet & desktop) and false for mobile (< 768px). */
export function useIsDesktopViewport(): boolean {
  return useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot
  );
}

export interface SwipeCardDeckItem {
  key: string;
  label: string;
  cardBg: string;
  cardLightInk?: boolean;
  renderContent: (inkClass: string, badgeClass: string) => ReactNode;
}

const SWIPE_CARD_VARIANTS = {
  exit: (dir: number) =>
    dir >= 0
      ? {
          x: -340,
          rotate: -12,
          opacity: 0,
          transition: { duration: 0.24, ease: "easeIn" as const },
        }
      : {
          opacity: 0,
          scale: 0.9,
          y: 24,
          transition: { duration: 0.16, ease: "easeOut" as const },
        },
};

function SwipeDeckCard({
  item,
  depth,
  isFront,
  direction,
  canGoNext,
  canGoPrev,
  onNext,
  onPrev,
}: {
  item: SwipeCardDeckItem;
  depth: number;
  isFront: boolean;
  direction: number;
  canGoNext: boolean;
  canGoPrev: boolean;
  onNext: () => void;
  onPrev: () => void;
}) {
  const { cardBg, cardLightInk, renderContent } = item;
  const inkClass = cardLightInk ? "text-white" : "text-[#111]";
  const badgeClass = cardLightInk
    ? "border-white/30 bg-white/15 text-white"
    : "border-[#111]/25 bg-black/[0.08] text-[#111]";

  const restX = depth * 10;
  const restY = depth * 10;
  const restScale = 1 - depth * 0.045;
  const restRotate = depth * 1.4;

  const cardX = useMotionValue(isFront && direction < 0 ? -320 : restX);
  const cardRotate = useTransform(
    cardX,
    [-220, 0, 220],
    [-10, restRotate, 10]
  );

  useEffect(() => {
    const controls = animate(cardX, restX, {
      type: "spring",
      stiffness: 320,
      damping: 28,
      mass: 0.75,
    });
    return () => controls.stop();
  }, [cardX, restX, isFront]);

  return (
    <motion.article
      custom={direction}
      variants={SWIPE_CARD_VARIANTS}
      initial={
        isFront && direction < 0
          ? { y: 0, scale: 1, opacity: 0.9 }
          : { y: restY, scale: restScale, opacity: depth === 2 ? 0.92 : 1 }
      }
      animate={{
        y: restY,
        scale: restScale,
        opacity: 1,
      }}
      exit="exit"
      transition={{
        type: "spring",
        stiffness: 320,
        damping: 28,
        mass: 0.75,
      }}
      drag={isFront ? "x" : false}
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{
        left: canGoNext ? 0.65 : 0.16,
        right: canGoPrev ? 0.65 : 0.16,
      }}
      onDragEnd={(_, info) => {
        if (!isFront) return;
        const swipedLeft = info.offset.x < -52 || info.velocity.x < -360;
        const swipedRight = info.offset.x > 52 || info.velocity.x > 360;
        if (swipedLeft && canGoNext) {
          onNext();
          return;
        }
        if (swipedRight && canGoPrev) {
          onPrev();
          return;
        }
        animate(cardX, 0, {
          type: "spring",
          stiffness: 360,
          damping: 28,
        });
      }}
      style={{
        x: cardX,
        rotate: cardRotate,
        zIndex: 30 - depth,
        backgroundColor: cardBg,
        touchAction: "pan-y",
      }}
      className={`absolute inset-0 rounded-[24px] p-6 flex flex-col justify-between ${inkClass} shadow-[0_18px_40px_rgba(0,0,0,0.55)] select-none will-change-transform ${
        isFront ? "cursor-grab active:cursor-grabbing" : "pointer-events-none"
      }`}
    >
      {renderContent(inkClass, badgeClass)}
    </motion.article>
  );
}

/** Shared mobile-only horizontal swipe stack with 2 peeking cards behind and dot pagination. */
export default function SwipeCardDeck({
  items,
  heightClass = "h-[338px]",
  ariaLabel,
}: {
  items: readonly SwipeCardDeckItem[];
  heightClass?: string;
  ariaLabel: string;
}) {
  const [rawIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);

  if (items.length === 0) return null;

  const activeIndex = Math.min(rawIndex, items.length - 1);

  const paginate = (step: 1 | -1) => {
    setDirection(step);
    setActiveIndex((prev) =>
      Math.max(0, Math.min(items.length - 1, prev + step))
    );
  };

  const jumpTo = (target: number) => {
    if (target === activeIndex) return;
    setDirection(target > activeIndex ? 1 : -1);
    setActiveIndex(target);
  };

  const visibleIndices = [
    activeIndex + 2,
    activeIndex + 1,
    activeIndex,
  ].filter((idx) => idx < items.length);

  return (
    <div className="w-full max-w-[390px] mx-auto">
      <div className="pr-5 pb-5">
        <div className={`relative w-full ${heightClass}`}>
          <AnimatePresence initial={false} custom={direction}>
            {visibleIndices.map((idx) => (
              <SwipeDeckCard
                key={items[idx].key}
                item={items[idx]}
                depth={idx - activeIndex}
                isFront={idx === activeIndex}
                direction={direction}
                canGoNext={activeIndex < items.length - 1}
                canGoPrev={activeIndex > 0}
                onNext={() => paginate(1)}
                onPrev={() => paginate(-1)}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div
        className="mt-5 flex items-center justify-center gap-2"
        role="tablist"
        aria-label={ariaLabel}
      >
        {items.map((item, idx) => {
          const active = idx === activeIndex;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={`Show ${item.label} (${idx + 1} of ${items.length})`}
              onClick={() => jumpTo(idx)}
              style={{
                backgroundColor: active
                  ? item.cardBg
                  : "rgba(255,255,255,0.28)",
              }}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                active ? "w-6" : "w-2 hover:bg-white/55"
              }`}
            />
          );
        })}
      </div>
    </div>
  );
}
