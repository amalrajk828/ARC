import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface ButtonBaseProps {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "dark" | "outline" | "ghost";
  size?: "sm" | "default" | "lg";
  withArrow?: boolean;
  className?: string;
}

type ButtonAsButton = ButtonBaseProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    href?: undefined;
  };

type ButtonAsLink = ButtonBaseProps &
  React.AnchorHTMLAttributes<HTMLAnchorElement> & {
    href: string;
  };

export type ButtonProps = ButtonAsButton | ButtonAsLink;

export default function Button({
  children,
  variant = "primary",
  size = "default",
  withArrow = false,
  className = "",
  ...props
}: ButtonProps) {
  const variantStyles = {
    primary:
      "bg-[#f4f1ea] hover:bg-white text-[#04121c] border border-[#f4f1ea] font-medium disabled:opacity-45 disabled:pointer-events-none",
    secondary:
      "bg-transparent hover:bg-[#f4f1ea] text-[#f4f1ea] hover:text-[#04121c] border border-[rgba(244,241,234,0.45)] disabled:opacity-45 disabled:pointer-events-none",
    dark:
      "bg-[#0a2131] hover:bg-[#123048] text-[#f4f1ea] border border-[rgba(244,241,234,0.28)] disabled:opacity-45 disabled:pointer-events-none",
    outline:
      "bg-transparent hover:bg-[rgba(244,241,234,0.08)] text-[rgba(244,241,234,0.88)] border border-[rgba(244,241,234,0.24)] disabled:opacity-45 disabled:pointer-events-none",
    ghost:
      "bg-transparent hover:bg-[rgba(244,241,234,0.06)] text-[rgba(244,241,234,0.75)] hover:text-[#f4f1ea] border border-transparent disabled:opacity-45 disabled:pointer-events-none",
  };

  const sizeStyles = {
    sm: "px-3.5 py-2 text-[11px]",
    default: "px-5 py-2.5 text-[11.5px]",
    lg: "px-6 py-3.5 text-[12px]",
  };

  const combined = `group inline-flex items-center justify-center gap-2 rounded-[2px] font-tech uppercase tracking-[0.14em] transition-all duration-200 cursor-pointer ${variantStyles[variant]} ${sizeStyles[size]} ${className}`;

  if ("href" in props && props.href) {
    const { href, ...rest } = props as ButtonAsLink;
    return (
      <Link href={href} className={combined} {...rest}>
        <span>{children}</span>
        {withArrow && (
          <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
        )}
      </Link>
    );
  }

  return (
    <button className={combined} {...(props as ButtonAsButton)}>
      <span>{children}</span>
      {withArrow && (
        <ArrowRight className="w-3.5 h-3.5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
      )}
    </button>
  );
}
