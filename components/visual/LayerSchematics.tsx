import React from "react";

export function LayerSchematic({
  layer,
  className = "",
}: {
  layer: 1 | 2 | 3 | 4;
  className?: string;
}) {
  const strokeMain = "rgba(244, 241, 234, 0.85)";
  const strokeDim = "rgba(244, 241, 234, 0.25)";

  if (layer === 1) {
    // Discovery Dish (Radar sweep across Malappuram -> Kerala)
    return (
      <svg viewBox="0 0 320 180" className={`w-full h-auto ${className}`} fill="none" aria-hidden="true">
        <line x1="20" y1="150" x2="300" y2="150" stroke={strokeDim} strokeWidth="1" />
        <path d="M88 112 C110 42, 210 42, 232 112" stroke={strokeMain} strokeWidth="1.4" />
        <ellipse cx="160" cy="112" rx="72" ry="16" stroke={strokeDim} strokeWidth="1.1" />
        <line x1="160" y1="150" x2="160" y2="66" stroke={strokeMain} strokeWidth="1.2" />
        <circle cx="160" cy="48" r="18" stroke="#ff3d81" strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx="160" cy="48" r="4" fill="#ff3d81" />
        <circle cx="98" cy="128" r="3" fill="#ff3d81" opacity="0.7" />
        <circle cx="222" cy="128" r="3" fill="#ff3d81" opacity="0.7" />
      </svg>
    );
  }

  if (layer === 2) {
    // Audit Sphere inside gimbal rings (Website health & speed telemetry)
    return (
      <svg viewBox="0 0 320 180" className={`w-full h-auto ${className}`} fill="none" aria-hidden="true">
        <line x1="20" y1="150" x2="300" y2="150" stroke={strokeDim} strokeWidth="1" />
        <ellipse cx="160" cy="86" rx="68" ry="26" transform="rotate(-14 160 86)" stroke={strokeDim} strokeWidth="1.2" />
        <ellipse cx="160" cy="86" rx="68" ry="26" transform="rotate(14 160 86)" stroke={strokeMain} strokeWidth="1.2" />
        <circle cx="160" cy="86" r="34" stroke="#ffc233" strokeWidth="1.5" />
        <circle cx="160" cy="86" r="10" stroke={strokeMain} strokeWidth="1.1" />
        <circle cx="160" cy="86" r="3" fill="#ffc233" />
        <line x1="160" y1="120" x2="160" y2="150" stroke={strokeDim} strokeWidth="1.2" />
      </svg>
    );
  }

  if (layer === 3) {
    // Code / AI Iris Lock (Strict grounded drafting, zero hallucinations)
    return (
      <svg viewBox="0 0 320 180" className={`w-full h-auto ${className}`} fill="none" aria-hidden="true">
        <line x1="20" y1="150" x2="300" y2="150" stroke={strokeDim} strokeWidth="1" />
        <rect x="108" y="34" width="104" height="104" rx="2" stroke={strokeMain} strokeWidth="1.3" />
        <circle cx="160" cy="86" r="36" stroke="#38a6ff" strokeWidth="1.4" />
        <polygon points="160,54 188,86 160,118 132,86" stroke={strokeDim} strokeWidth="1.2" />
        <circle cx="160" cy="86" r="6" fill="#38a6ff" />
        <line x1="72" y1="86" x2="108" y2="86" stroke={strokeDim} strokeWidth="1" />
        <line x1="212" y1="86" x2="248" y2="86" stroke={strokeDim} strokeWidth="1" />
      </svg>
    );
  }

  // Layer 4: Human Approval Mooring Gate (Opt-out + Daily Cap + Approve before send)
  return (
    <svg viewBox="0 0 320 180" className={`w-full h-auto ${className}`} fill="none" aria-hidden="true">
      <line x1="20" y1="150" x2="300" y2="150" stroke={strokeDim} strokeWidth="1" />
      <circle cx="160" cy="76" r="38" stroke="#2be3a0" strokeWidth="1.6" />
      <circle cx="160" cy="76" r="24" stroke={strokeMain} strokeWidth="1.2" />
      <line x1="160" y1="114" x2="160" y2="150" stroke="#2be3a0" strokeWidth="1.6" />
      <path d="M124 150 L196 150" stroke="#2be3a0" strokeWidth="2.4" />
      <path d="M148 76 L157 85 L175 67" stroke="#2be3a0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function InstrumentThumb({
  index,
  accentColor,
}: {
  index: number;
  accentColor: string;
}) {
  const dim = "rgba(244, 241, 234, 0.28)";
  const bright = "rgba(244, 241, 234, 0.85)";
  const variant = index % 5;

  return (
    <svg viewBox="0 0 280 140" className="w-full h-full" fill="none" aria-hidden="true">
      <line x1="14" y1="114" x2="266" y2="114" stroke={dim} strokeWidth="1" />
      {variant === 0 && (
        <>
          <path d="M90 88 C105 40, 175 40, 190 88" stroke={bright} strokeWidth="1.3" />
          <ellipse cx="140" cy="88" rx="50" ry="11" stroke={dim} strokeWidth="1" />
          <circle cx="140" cy="40" r="5" fill={accentColor} />
          <line x1="140" y1="45" x2="140" y2="114" stroke={dim} strokeWidth="1" />
        </>
      )}
      {variant === 1 && (
        <>
          <circle cx="140" cy="68" r="28" stroke={bright} strokeWidth="1.3" />
          <ellipse cx="140" cy="68" rx="46" ry="14" stroke={accentColor} strokeWidth="1.2" />
          <circle cx="102" cy="68" r="3" fill={accentColor} />
          <circle cx="178" cy="68" r="3" fill={accentColor} />
          <line x1="140" y1="96" x2="140" y2="114" stroke={dim} strokeWidth="1" />
        </>
      )}
      {variant === 2 && (
        <>
          <line x1="88" y1="54" x2="192" y2="54" stroke={bright} strokeWidth="1.3" />
          <line x1="140" y1="32" x2="140" y2="114" stroke={bright} strokeWidth="1.2" />
          <rect x="74" y="66" width="28" height="20" stroke={accentColor} strokeWidth="1.2" />
          <rect x="178" y="66" width="28" height="20" stroke={dim} strokeWidth="1.2" />
          <circle cx="140" cy="32" r="4" fill={accentColor} />
        </>
      )}
      {variant === 3 && (
        <>
          <rect x="82" y="54" width="32" height="32" stroke={bright} strokeWidth="1.2" />
          <rect x="124" y="46" width="32" height="40" stroke={accentColor} strokeWidth="1.3" />
          <rect x="166" y="54" width="32" height="32" stroke={dim} strokeWidth="1.2" />
          <line x1="68" y1="94" x2="212" y2="94" stroke={bright} strokeWidth="1.2" />
        </>
      )}
      {variant === 4 && (
        <>
          <rect x="86" y="42" width="108" height="58" stroke={dim} strokeWidth="1.1" />
          <line x1="118" y1="42" x2="118" y2="100" stroke={bright} strokeWidth="1.2" />
          <line x1="162" y1="42" x2="162" y2="100" stroke={accentColor} strokeWidth="1.4" />
          <circle cx="162" cy="71" r="4.5" fill={accentColor} />
        </>
      )}
    </svg>
  );
}
