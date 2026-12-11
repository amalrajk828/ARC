import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  variant?: "glass" | "stone" | "white" | "dark" | "slate";
  padding?: "default" | "compact" | "generous" | "none";
  crimsonRail?: boolean;
  accentColor?: "teal" | "blue" | "amber" | "rose";
  className?: string;
}

export default function Card({
  children,
  variant = "white",
  padding = "default",
  crimsonRail = false,
  accentColor = "blue",
  className = "",
  ...props
}: CardProps) {
  const variantStyles = {
    glass: "bg-[#071b29]/75 backdrop-blur-md border border-[rgba(244,241,234,0.16)] text-[#f4f1ea]",
    stone: "bg-[#07121b] border border-[rgba(244,241,234,0.16)] text-[#f4f1ea]",
    white: "bg-[#071b29]/85 border border-[rgba(244,241,234,0.16)] text-[#f4f1ea]",
    slate: "bg-gradient-to-b from-[#0a2131] to-[#071b29] border border-[rgba(244,241,234,0.22)] text-[#f4f1ea]",
    dark: "bg-[#04121c] border border-[rgba(244,241,234,0.2)] text-[#f4f1ea]",
  };

  const paddingStyles = {
    default: "p-5 sm:p-6",
    compact: "p-4",
    generous: "p-6 sm:p-8",
    none: "p-0",
  };

  const railColors = {
    teal: "bg-[#2be3a0]",
    blue: "bg-[#38a6ff]",
    amber: "bg-[#ffc233]",
    rose: "bg-[#ff3d81]",
  };

  return (
    <div
      className={`relative rounded-[3px] ${variantStyles[variant]} ${paddingStyles[padding]} ${className}`}
      {...props}
    >
      {crimsonRail && (
        <div
          className={`absolute top-0 inset-x-0 h-[2px] ${railColors[accentColor]} pointer-events-none`}
          aria-hidden="true"
        />
      )}
      {children}
    </div>
  );
}
