import React from "react";

export interface EyebrowPillProps {
  children?: React.ReactNode;
  text?: string;
  tone?: "maroon" | "dark" | "teal" | "blue" | "amber" | "rose";
  className?: string;
}

export default function EyebrowPill({
  children,
  text,
  tone = "blue",
  className = "",
}: EyebrowPillProps) {
  const content = text ?? children;
  const dotMap = {
    maroon: "bg-[#ff3d81]",
    dark: "bg-[#38a6ff]",
    teal: "bg-[#2be3a0]",
    blue: "bg-[#38a6ff]",
    amber: "bg-[#ffc233]",
    rose: "bg-[#ff3d81]",
  };

  return (
    <div
      className={`inline-flex items-center gap-2.5 font-tech text-[11.5px] font-normal uppercase tracking-[0.16em] text-[rgba(244,241,234,0.82)] select-none ${className}`}
    >
      <span className={`arc-dot ${dotMap[tone]}`} aria-hidden="true" />
      <span>{content}</span>
    </div>
  );
}
