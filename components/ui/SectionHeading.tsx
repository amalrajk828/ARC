import React from "react";
import EyebrowPill from "./EyebrowPill";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  actions,
  className = "",
}: SectionHeadingProps) {
  return (
    <div
      className={`flex flex-col gap-5 md:flex-row md:items-end md:justify-between pb-6 mb-8 border-b border-[rgba(244,241,234,0.16)] ${className}`}
    >
      <div className="max-w-3xl">
        {eyebrow && (
          <div className="mb-3">
            <EyebrowPill text={eyebrow} tone="blue" />
          </div>
        )}
        <h1 className="font-sign text-[38px] sm:text-[52px] lg:text-[64px] font-extrabold text-[#fbf8f1] leading-[0.9] tracking-[0.008em]">
          {title}
        </h1>
        {description && (
          <p className="mt-4 text-[15px] sm:text-[16.5px] text-[rgba(244,241,234,0.78)] leading-[1.6] max-w-[62ch]">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}
