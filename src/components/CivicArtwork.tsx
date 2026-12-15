import React from "react";
import type { CounterServiceId } from "../types";

/**
 * Architectural elevation of an Indian civic secretariat & public service pavilion
 * (no national emblem, no government logo — pure architectural heritage linework).
 */
export const SecretariatSkylineSvg: React.FC<{ className?: string }> = ({ className = "" }) => (
  <svg
    viewBox="0 0 1200 220"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    {/* Ground & stepped stone plinth */}
    <line x1="20" y1="206" x2="1180" y2="206" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
    <line x1="80" y1="196" x2="1120" y2="196" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
    <rect x="130" y="186" width="940" height="10" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.3" />

    {/* Left civic wing colonnade */}
    <rect x="150" y="106" width="290" height="80" stroke="currentColor" strokeWidth="1" strokeOpacity="0.32" />
    <line x1="142" y1="106" x2="444" y2="106" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.38" />
    <line x1="146" y1="98" x2="440" y2="98" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.28" />
    {[175, 210, 245, 280, 315, 350, 385, 415].map((x) => (
      <g key={`lw-${x}`}>
        <path
          d={`M${x} 186 V134 C${x} 123 ${x + 18} 123 ${x + 18} 134 V186`}
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.34"
        />
        <circle cx={x + 9} cy="116" r="2.2" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.28" />
      </g>
    ))}
    {/* Left chhatri cupola */}
    <path d="M225 98 L235 80 H265 L275 98" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.3" />
    <path d="M233 80 C237 64 263 64 267 80" stroke="currentColor" strokeWidth="1" strokeOpacity="0.34" />
    <line x1="250" y1="67" x2="250" y2="56" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.34" />

    {/* Central grand secretariat portico & dome */}
    <rect x="440" y="84" width="320" height="102" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.38" />
    <polygon points="432,84 600,52 768,84" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.38" />
    <rect x="524" y="42" width="152" height="18" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.32" />
    {/* Central heritage dome */}
    <path d="M536 42 C536 8 664 8 664 42" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.42" />
    <path d="M555 42 C558 18 642 18 645 42" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.25" />
    <line x1="600" y1="16" x2="600" y2="4" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.42" />
    <circle cx="600" cy="36" r="7" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.35" />

    {/* Portico tall columns & arched doorway */}
    {[468, 502, 536, 664, 698, 732].map((x) => (
      <g key={`col-${x}`}>
        <line x1={x} y1="84" x2={x} y2="186" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" />
        <line x1={x + 6} y1="84" x2={x + 6} y2="186" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.24" />
      </g>
    ))}
    <path
      d="M562 186 V122 C562 96 638 96 638 122 V186"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeOpacity="0.44"
    />
    <path
      d="M575 186 V130 C575 110 625 110 625 130 V186"
      stroke="currentColor"
      strokeWidth="0.8"
      strokeOpacity="0.28"
    />
    {/* Steps */}
    <line x1="550" y1="191" x2="650" y2="191" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.35" />
    <line x1="540" y1="201" x2="660" y2="201" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.35" />
    {/* Subtle vermilion architectural clock medallion */}
    <circle cx="600" cy="68" r="5" stroke="var(--stamp-vermilion)" strokeWidth="1.2" strokeOpacity="0.7" />
    <path d="M600 65.5 V68 L602 69.5" stroke="var(--stamp-vermilion)" strokeWidth="1" strokeOpacity="0.7" />

    {/* Right civic wing colonnade */}
    <rect x="760" y="106" width="290" height="80" stroke="currentColor" strokeWidth="1" strokeOpacity="0.32" />
    <line x1="756" y1="106" x2="1058" y2="106" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.38" />
    <line x1="760" y1="98" x2="1054" y2="98" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.28" />
    {[776, 810, 845, 880, 915, 950, 985, 1018].map((x) => (
      <g key={`rw-${x}`}>
        <path
          d={`M${x} 186 V134 C${x} 123 ${x + 18} 123 ${x + 18} 134 V186`}
          stroke="currentColor"
          strokeWidth="0.9"
          strokeOpacity="0.34"
        />
        <circle cx={x + 9} cy="116" r="2.2" stroke="currentColor" strokeWidth="0.8" strokeOpacity="0.28" />
      </g>
    ))}
    {/* Right chhatri cupola */}
    <path d="M925 98 L935 80 H965 L975 98" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.3" />
    <path d="M933 80 C937 64 963 64 967 80" stroke="currentColor" strokeWidth="1" strokeOpacity="0.34" />
    <line x1="950" y1="67" x2="950" y2="56" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.34" />

    {/* Flanking courtyard trees (organic civic garden balance) */}
    <path d="M95 196 V162 M95 170 L83 158 M95 166 L107 154" stroke="currentColor" strokeWidth="1" strokeOpacity="0.3" />
    <circle cx="95" cy="148" r="18" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.24" strokeDasharray="3 3" />
    <path d="M1105 196 V162 M1105 170 L1093 158 M1105 166 L1117 154" stroke="currentColor" strokeWidth="1" strokeOpacity="0.3" />
    <circle cx="1105" cy="148" r="18" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.24" strokeDasharray="3 3" />
  </svg>
);

/**
 * Compact architectural & service counter illustrations for the welcome panel & Help page.
 */
export const ServicePavilionStripSvg: React.FC<{ variant: "counter" | "records" | "shield"; className?: string }> = ({
  variant,
  className = "",
}) => {
  if (variant === "counter") {
    return (
      <svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
        <rect x="14" y="14" width="152" height="74" rx="4" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.32" />
        <path d="M36 72 V42 C36 28 74 28 74 42 V72" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
        <path d="M106 72 V42 C106 28 144 28 144 42 V72" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.65" />
        <line x1="22" y1="72" x2="158" y2="72" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.7" />
        <rect x="47" y="20" width="16" height="6" rx="1" stroke="var(--stamp-vermilion)" strokeWidth="1.1" strokeOpacity="0.85" />
        <rect x="117" y="20" width="16" height="6" rx="1" stroke="currentColor" strokeWidth="1" strokeOpacity="0.5" />
        <circle cx="55" cy="49" r="5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
        <path d="M46 67 C46 59 64 59 64 67" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
        <rect x="116" y="45" width="18" height="21" rx="1.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.6" />
        <line x1="120" y1="52" x2="130" y2="52" stroke="var(--stamp-vermilion)" strokeWidth="1.2" strokeOpacity="0.85" />
        <line x1="120" y1="57" x2="130" y2="57" stroke="currentColor" strokeWidth="1" strokeOpacity="0.55" />
        <line x1="120" y1="62" x2="127" y2="62" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
      </svg>
    );
  }

  if (variant === "records") {
    return (
      <svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
        <path d="M30 84 H150" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.6" />
        <rect x="42" y="34" width="96" height="50" stroke="currentColor" strokeWidth="1.1" strokeOpacity="0.45" />
        <polygon points="36,34 90,12 144,34" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.6" />
        <circle cx="90" cy="24" r="3" stroke="var(--stamp-vermilion)" strokeWidth="1.1" strokeOpacity="0.85" />
        <line x1="58" y1="34" x2="58" y2="84" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="76" y1="34" x2="76" y2="84" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="104" y1="34" x2="104" y2="84" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
        <line x1="122" y1="34" x2="122" y2="84" stroke="currentColor" strokeWidth="1" strokeOpacity="0.4" />
        <path d="M79 84 V58 C79 51 101 51 101 58 V84" stroke="var(--stamp-vermilion)" strokeWidth="1.2" strokeOpacity="0.8" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 180 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className}>
      <path
        d="M90 14 L130 28 V52 C130 70 112 82 90 88 C68 82 50 70 50 52 V28 L90 14 Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeOpacity="0.65"
      />
      <path
        d="M77 51 L86 60 L105 40"
        stroke="var(--stamp-vermilion)"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="90" cy="50" r="24" stroke="currentColor" strokeWidth="0.9" strokeOpacity="0.25" strokeDasharray="3 3" />
    </svg>
  );
};

export const ServiceIconSvg: React.FC<{ serviceId: CounterServiceId; className?: string }> = ({
  serviceId,
  className = "w-4 h-4",
}) => {
  switch (serviceId) {
    case "aadhaar":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <circle cx="9" cy="11" r="2" />
          <path d="M6.5 16c.6-1.5 4.4-1.5 5 0" />
          <path d="M14 10h4M14 14h4" />
        </svg>
      );
    case "pan":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M7 9h10M7 13h5M15 13h2" />
        </svg>
      );
    case "passport":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <circle cx="12" cy="11" r="3.5" />
          <path d="M8.5 17.5h7" />
        </svg>
      );
    case "driving_licence":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="8" />
          <circle cx="12" cy="12" r="2" />
          <path d="M12 4v6M4.8 15l5.4-2.2M19.2 15l-5.4-2.2" />
        </svg>
      );
    case "voter_id":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <rect x="4" y="10" width="16" height="10" rx="1.5" />
          <path d="M8 10V5h8v5M9.5 14.5l2 2 3.5-3.5" />
        </svg>
      );
    case "ration_card":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <path d="M5 4h11l3 3v13H5z" />
          <path d="M9 10h6M9 14h6M9 18h4" />
        </svg>
      );
    case "certificates":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <path d="M6 3h12v14H6z" />
          <path d="M9 8h6M9 12h4" />
          <circle cx="15" cy="17" r="3" />
          <path d="M14 19.8V22l1-.7 1 .7v-2.2" />
        </svg>
      );
    case "epf_uan":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <path d="M4 19h16M6 19V9l6-4 6 4v10" />
          <path d="M10 19v-5h4v5" />
        </svg>
      );
    case "scholarships":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <path d="M3 9l9-4 9 4-9 4-9-4z" />
          <path d="M7 11.5v5c0 1.5 2.2 2.5 5 2.5s5-1 5-2.5v-5" />
        </svg>
      );
    case "grievance":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="16" rx="2" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
      );
    case "cyber_fraud":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
          <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3z" />
          <path d="M12 9v4M12 16h.01" />
        </svg>
      );
  }
};

export const RubberStamp: React.FC<{
  text: string;
  tone?: "vermilion" | "slate" | "alert";
  className?: string;
}> = ({ text, tone = "vermilion", className = "" }) => {
  const toneClass =
    tone === "alert"
      ? "text-[#991B1B] dark:text-[#FCA5A5] border-[#991B1B] dark:border-[#FCA5A5] bg-[#FEE2E2]/45 dark:bg-[#7F1D1D]/25"
      : tone === "slate"
      ? "text-stone-700 dark:text-stone-300 border-stone-500/60 dark:border-stone-500 bg-stone-200/40 dark:bg-stone-800/40"
      : "text-[var(--stamp-vermilion)] border-[var(--stamp-vermilion)] bg-[#B93822]/5 dark:bg-[#E55B42]/10";

  return (
    <span
      className={`rubber-stamp font-mono-token inline-block px-2 py-0.5 text-[10px] font-semibold leading-tight rounded-[3px] whitespace-nowrap shrink-0 ${toneClass} ${className}`}
    >
      {text}
    </span>
  );
};
