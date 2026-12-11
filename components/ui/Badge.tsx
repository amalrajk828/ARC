import React from "react";
import { PROBLEM_LABELS, PRIORITY_LABELS, STATUS_LABELS } from "@/lib/constants";
import type { LeadStatus, PriorityLevel, WebsiteProblem } from "@/lib/types";

export function PriorityBadge({ priority }: { priority: PriorityLevel }) {
  const dotColors: Record<PriorityLevel, string> = {
    HIGH: "bg-[#ff3d81]",
    MEDIUM: "bg-[#ffc233]",
    LOW: "bg-[#38a6ff]",
  };

  return (
    <span className="inline-flex items-center gap-2 font-tech text-[11px] uppercase tracking-[0.12em] text-[#f4f1ea]">
      <span className={`arc-dot ${dotColors[priority]}`} />
      {PRIORITY_LABELS[priority]}
    </span>
  );
}

export function StatusBadge({ status }: { status: LeadStatus }) {
  const dotColors: Record<LeadStatus, string> = {
    NEW: "bg-[#38a6ff]",
    AUDITED: "bg-[#38a6ff]",
    READY_FOR_EMAIL: "bg-[#2be3a0]",
    DRAFT_PENDING: "bg-[#ffc233]",
    APPROVED: "bg-[#2be3a0]",
    SENT: "bg-[#2be3a0]",
    REPLIED: "bg-[#2be3a0]",
    CONVERTED: "bg-[#2be3a0]",
    REJECTED: "bg-[#ff6a5e]",
    OPTED_OUT: "bg-[rgba(244,241,234,0.45)]",
    DISQUALIFIED: "bg-[rgba(244,241,234,0.3)]",
  };

  return (
    <span className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-[2px] border border-[rgba(244,241,234,0.18)] bg-[rgba(244,241,234,0.03)] font-tech text-[10.5px] uppercase tracking-[0.1em] text-[rgba(244,241,234,0.88)] whitespace-nowrap">
      <span className={`arc-dot ${dotColors[status]}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}

export function ProblemPill({ problem }: { problem: WebsiteProblem }) {
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-[11px] font-tech tracking-[0.04em] bg-[#0a2131] text-[rgba(244,241,234,0.85)] border border-[rgba(244,241,234,0.16)] whitespace-nowrap">
      {PROBLEM_LABELS[problem]}
    </span>
  );
}
