"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Globe,
  Mail,
  MailPlus,
  Phone,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import { PriorityBadge, ProblemPill, StatusBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EyebrowPill from "@/components/ui/EyebrowPill";
import SpecTable from "@/components/ui/SpecTable";
import { CATEGORY_LABELS, STATUS_LABELS } from "@/lib/constants";
import { formatInr, formatRelativeDaysLeft, formatShortDate } from "@/lib/format";
import type { LeadStatus } from "@/lib/types";

function CheckRow({
  label,
  ok,
  detail,
}: {
  label: string;
  ok: boolean | null | undefined;
  detail: string;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 border-t border-[rgba(244,241,234,0.12)]">
      <div>
        <div className="text-[13.5px] font-medium text-[#f4f1ea]">{label}</div>
        <div className="text-[12.5px] text-[rgba(244,241,234,0.65)]">{detail}</div>
      </div>
      {ok === true ? (
        <span className="inline-flex items-center gap-1.5 font-tech text-[11px] uppercase tracking-[0.1em] text-[#2be3a0]">
          <CheckCircle2 className="w-3.5 h-3.5" /> Pass
        </span>
      ) : ok === false ? (
        <span className="inline-flex items-center gap-1.5 font-tech text-[11px] uppercase tracking-[0.1em] text-[#ff6a5e]">
          <XCircle className="w-3.5 h-3.5" /> Gap
        </span>
      ) : (
        <span className="font-tech text-[11px] text-[rgba(244,241,234,0.5)]">N/A</span>
      )}
    </div>
  );
}

export default function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const {
    leads,
    packages,
    drafts,
    emailLogs,
    updateLeadPackage,
    updateLeadNotes,
    updateLeadStatus,
    runLeadAudit,
    createOrRegenerateDraft,
  } = useSampleData();

  const lead = leads.find((l) => l.id === id);
  const [notesDraft, setNotesDraft] = useState(lead?.notes ?? "");
  const [customQuote, setCustomQuote] = useState<string>(
    lead?.customQuoteInr ? String(lead.customQuoteInr) : ""
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!lead) {
    return (
      <Card variant="stone" className="text-center py-14">
        <h1 className="font-sign text-[34px] font-bold text-[#f4f1ea]">
          Lead not found
        </h1>
        <p className="text-[14px] text-[rgba(244,241,234,0.7)] mt-2">
          This lead may have been removed or the sample dataset was reset.
        </p>
        <div className="mt-5">
          <Button href="/leads" variant="primary" withArrow>
            Back to Leads
          </Button>
        </div>
      </Card>
    );
  }

  const audit = lead.latestAudit;
  const activePkg =
    packages.find((p) => p.slug === lead.recommendedPackageSlug) || packages[2];
  const leadDrafts = drafts.filter((d) => d.leadId === lead.id);
  const leadLogs = emailLogs.filter((e) => e.leadId === lead.id);

  const handleSavePackage = (slug: string) => {
    const parsed = customQuote.trim() ? Number(customQuote) : null;
    updateLeadPackage(
      lead.id,
      slug,
      slug === "custom-quote" && parsed && !Number.isNaN(parsed) ? parsed : null
    );
    setFeedback("Recommended package updated.");
  };

  const handleDraftEmail = async () => {
    const res = await createOrRegenerateDraft(lead.id);
    setFeedback(res.message);
  };

  const handleReaudit = async () => {
    const res = await runLeadAudit(lead.id);
    setFeedback(res.message);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(244,241,234,0.14)]">
        <Link
          href="/leads"
          className="inline-flex items-center gap-2 font-tech text-[11.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.78)] hover:text-[#f4f1ea]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Leads
        </Link>
        <div className="flex items-center gap-3">
          <PriorityBadge priority={lead.priority} />
          <StatusBadge status={lead.status} />
        </div>
      </div>

      <Card variant="slate" crimsonRail accentColor="blue" padding="generous">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div>
            <EyebrowPill text={CATEGORY_LABELS[lead.category]} tone="blue" className="mb-3" />
            <h1 className="font-sign text-[36px] sm:text-[48px] font-extrabold text-[#fbf8f1] leading-[0.94]">
              {lead.businessName}
            </h1>
            <p className="text-[14.5px] text-[rgba(244,241,234,0.76)] mt-2">
              {lead.formattedAddress || lead.locationText}
            </p>

            <div className="mt-5 flex flex-wrap gap-5 text-[13.5px] text-[#f4f1ea]">
              <span className="inline-flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#38a6ff]" />
                {lead.websiteUrl ? (
                  <a
                    href={lead.websiteUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#38a6ff] hover:underline inline-flex items-center gap-1"
                  >
                    {lead.normalizedDomain} <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-[#ffc233]">No website listed</span>
                )}
              </span>

              <span className="inline-flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#2be3a0]" />
                <span>{lead.publicEmail || "No public email detected"}</span>
              </span>

              <span className="inline-flex items-center gap-2 font-tech text-[12.5px]">
                <Phone className="w-4 h-4 text-[rgba(244,241,234,0.65)]" />
                <span>{lead.phone || "—"}</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:items-end gap-3 shrink-0">
            <div className="border border-[rgba(244,241,234,0.22)] bg-[#04121c] px-5 py-3 text-left sm:text-right">
              <div className="font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)]">
                Lead Score · {lead.source.replace("_", " ")}
              </div>
              <div className="font-sign text-[40px] font-extrabold text-[#38a6ff] leading-none mt-1">
                {lead.leadScore}/100
              </div>
              <div className="font-tech text-[11px] text-[rgba(244,241,234,0.55)] mt-1">
                {formatRelativeDaysLeft(lead.placesDataExpiresAt)}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="dark" onClick={handleReaudit}>
                Refresh Audit
              </Button>
              <Button
                variant="primary"
                onClick={handleDraftEmail}
                disabled={
                  !lead.publicEmail ||
                  lead.status === "DISQUALIFIED" ||
                  lead.status === "OPTED_OUT" ||
                  lead.status === "SENT"
                }
              >
                <MailPlus className="w-3.5 h-3.5" />
                {leadDrafts.length > 0 ? "Regenerate Draft" : "Generate Draft"}
              </Button>
              {leadDrafts.length > 0 && (
                <Button href="/queue" variant="secondary" withArrow>
                  Open Queue
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {feedback && (
        <div className="border border-[rgba(43,227,160,0.35)] bg-[#071b29] px-4 py-3 text-[13px] text-[#2be3a0]">
          {feedback}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card variant="white" crimsonRail accentColor="amber">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="font-sign text-[28px] font-extrabold text-[#f4f1ea]">
                Website Audit Telemetry
              </h2>
              <span className="font-tech text-[11px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.6)]">
                Audited: {formatShortDate(lead.lastAuditedAt)}
              </span>
            </div>

            <div className="mb-5 flex flex-wrap gap-1.5">
              {lead.problemsFound.length > 0 ? (
                lead.problemsFound.map((p) => <ProblemPill key={p} problem={p} />)
              ) : (
                <span className="text-[13px] text-[#2be3a0] font-medium">
                  No critical web development gaps detected.
                </span>
              )}
            </div>

            {audit ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
                  <div className="bg-[#04121c] border border-[rgba(244,241,234,0.14)] p-3">
                    <div className="font-tech text-[10px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.58)]">
                      HTTP Status
                    </div>
                    <div className="font-sign text-[26px] font-bold text-[#f4f1ea] mt-0.5">
                      {audit.httpStatus ?? "No Site"}
                    </div>
                  </div>
                  <div className="bg-[#04121c] border border-[rgba(244,241,234,0.14)] p-3">
                    <div className="font-tech text-[10px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.58)]">
                      PSI Mobile
                    </div>
                    <div className="font-sign text-[26px] font-bold text-[#ff3d81] mt-0.5">
                      {audit.psiMobileScore !== null ? `${audit.psiMobileScore}/100` : "—"}
                    </div>
                  </div>
                  <div className="bg-[#04121c] border border-[rgba(244,241,234,0.14)] p-3">
                    <div className="font-tech text-[10px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.58)]">
                      TTFB / LCP
                    </div>
                    <div className="font-tech text-[14px] font-medium text-[#f4f1ea] mt-1.5">
                      {audit.ttfbMs ? `${audit.ttfbMs}ms` : "—"} /{" "}
                      {audit.lcpMs ? `${(audit.lcpMs / 1000).toFixed(1)}s` : "—"}
                    </div>
                  </div>
                  <div className="bg-[#04121c] border border-[rgba(244,241,234,0.14)] p-3">
                    <div className="font-tech text-[10px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.58)]">
                      Broken Links
                    </div>
                    <div className="font-sign text-[26px] font-bold text-[#ffc233] mt-0.5">
                      {audit.brokenLinksCount}
                    </div>
                  </div>
                </div>

                <div>
                  <CheckRow
                    label="Active Website Domain"
                    ok={audit.hasWebsite}
                    detail={audit.auditedUrl || "No website URL discovered"}
                  />
                  <CheckRow
                    label="HTTPS / SSL Security"
                    ok={audit.hasSsl}
                    detail={
                      audit.hasSsl === false
                        ? "Insecure HTTP detected"
                        : audit.hasSsl === true
                        ? "Valid HTTPS certificate"
                        : "Skipped (missing website)"
                    }
                  />
                  <CheckRow
                    label="Mobile Responsiveness & Viewport"
                    ok={audit.isMobileFriendly}
                    detail={
                      audit.hasViewportMeta === false
                        ? "Missing <meta name='viewport'> tag"
                        : audit.isMobileFriendly === false
                        ? "Layout overflow or poor mobile score"
                        : audit.isMobileFriendly === true
                        ? "Responsive mobile viewport verified"
                        : "Skipped"
                    }
                  />
                  <CheckRow
                    label="Online Enquiry Form"
                    ok={audit.hasEnquiryForm}
                    detail={
                      audit.hasEnquiryForm
                        ? "Contact / enquiry form detected"
                        : "No enquiry <form> found on site"
                    }
                  />
                  <CheckRow
                    label="Booking / Appointment System"
                    ok={audit.hasBookingSystem}
                    detail={
                      audit.hasBookingSystem
                        ? "Online booking / reservation flow present"
                        : "No online booking / appointment system detected"
                    }
                  />
                  <CheckRow
                    label="E-commerce Cart / Checkout"
                    ok={audit.hasEcommerceCart}
                    detail={
                      audit.hasEcommerceCart
                        ? "Cart / checkout workflow detected"
                        : "No online catalog checkout detected"
                    }
                  />
                </div>

                {audit.brokenLinksSample.length > 0 && (
                  <div className="mt-4 border border-[rgba(255,106,94,0.35)] bg-[#070c10] p-4">
                    <div className="font-tech text-[11px] uppercase tracking-[0.14em] text-[#ff6a5e] mb-2 flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" /> Broken Links Sampled
                    </div>
                    <ul className="space-y-1 font-tech text-[12px] text-[#f4f1ea]">
                      {audit.brokenLinksSample.map((b) => (
                        <li key={b.url}>
                          {b.url} → HTTP {b.status}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-4 bg-[#04121c] border border-[rgba(244,241,234,0.14)] p-4">
                  <div className="font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)] mb-2">
                    Verified Evidence Passed to Outreach Draft
                  </div>
                  <ul className="space-y-1.5 text-[13px] text-[rgba(244,241,234,0.85)]">
                    {Object.entries(audit.evidenceSummary).map(([k, v]) => (
                      <li key={k}>
                        <strong className="font-tech text-[11px] uppercase text-[#38a6ff] mr-2">
                          [{k}]
                        </strong>
                        {v}
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            ) : (
              <p className="text-[13.5px] text-[rgba(244,241,234,0.68)]">
                No detailed audit snapshot stored for this lead yet.
              </p>
            )}
          </Card>

          <SpecTable
            caption="Email Drafts & Send Log"
            headers={["Type", "Subject", "Recipient", "Status", "Date"]}
          >
            {leadDrafts.map((d) => (
              <tr key={d.id}>
                <td className="font-medium text-[#f4f1ea]">Draft</td>
                <td className="text-[#f4f1ea]">{d.subject}</td>
                <td className="font-tech text-[12px]">{d.recipientEmail}</td>
                <td className="font-tech text-[11.5px] text-[#ffc233]">{d.status}</td>
                <td className="font-tech text-[12px]">{formatShortDate(d.updatedAt)}</td>
              </tr>
            ))}
            {leadLogs.map((log) => (
              <tr key={log.id}>
                <td className="font-medium text-[#2be3a0]">Sent</td>
                <td className="text-[#f4f1ea]">{log.subject}</td>
                <td className="font-tech text-[12px]">{log.recipientEmail}</td>
                <td className="font-tech text-[11.5px] text-[#2be3a0]">{log.status}</td>
                <td className="font-tech text-[12px]">{formatShortDate(log.sentAt)}</td>
              </tr>
            ))}
            {leadDrafts.length === 0 && leadLogs.length === 0 && (
              <tr>
                <td colSpan={5} className="py-6 text-center text-[13px] text-[rgba(244,241,234,0.55)]">
                  No outreach drafts or sent emails yet.
                </td>
              </tr>
            )}
          </SpecTable>
        </div>

        <div className="space-y-6">
          <Card variant="stone" crimsonRail accentColor="teal">
            <h2 className="font-sign text-[24px] font-bold text-[#f4f1ea] mb-2">
              Recommended Solution
            </h2>
            <p className="text-[13.5px] text-[rgba(244,241,234,0.78)] leading-relaxed mb-4">
              {lead.recommendedSolution}
            </p>

            <label
              htmlFor="pkg-select"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)] mb-1.5"
            >
              ARC Package Tier
            </label>
            <select
              id="pkg-select"
              value={lead.recommendedPackageSlug}
              onChange={(e) => handleSavePackage(e.target.value)}
              className="arc-select w-full px-3 py-2 font-medium"
            >
              {packages.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name} — {formatInr(p.startingPriceInr, p.quoteManually)}
                </option>
              ))}
            </select>

            {activePkg.slug === "custom-quote" && (
              <div className="mt-3">
                <label
                  htmlFor="custom-quote"
                  className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)] mb-1"
                >
                  Manual Quote (₹)
                </label>
                <div className="flex gap-2">
                  <input
                    id="custom-quote"
                    type="number"
                    value={customQuote}
                    onChange={(e) => setCustomQuote(e.target.value)}
                    placeholder="e.g. 65000"
                    className="arc-input w-full px-3 py-2 font-tech"
                  />
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSavePackage("custom-quote")}
                  >
                    Set
                  </Button>
                </div>
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-[rgba(244,241,234,0.14)]">
              <div className="font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.58)]">
                Active Starting Price
              </div>
              <div className="font-sign text-[34px] font-extrabold text-[#2be3a0] mt-0.5 leading-none">
                {formatInr(
                  lead.customQuoteInr ?? activePkg.startingPriceInr,
                  activePkg.quoteManually && !lead.customQuoteInr
                )}
              </div>
            </div>
          </Card>

          <Card variant="white">
            <h2 className="font-sign text-[22px] font-bold text-[#f4f1ea] mb-3">
              Pipeline Status &amp; Notes
            </h2>
            <label
              htmlFor="status-select"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)] mb-1.5"
            >
              Lead Status
            </label>
            <select
              id="status-select"
              value={lead.status}
              onChange={(e) => {
                updateLeadStatus(lead.id, e.target.value as LeadStatus);
                setFeedback("Lead status updated.");
              }}
              className="arc-select w-full px-3 py-2 mb-4"
            >
              {(Object.keys(STATUS_LABELS) as LeadStatus[]).map((st) => (
                <option key={st} value={st}>
                  {STATUS_LABELS[st]}
                </option>
              ))}
            </select>

            <label
              htmlFor="lead-notes"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)] mb-1.5"
            >
              Internal Notes
            </label>
            <textarea
              id="lead-notes"
              rows={4}
              value={notesDraft}
              onChange={(e) => setNotesDraft(e.target.value)}
              className="arc-textarea w-full p-3"
            />
            <div className="mt-3 flex justify-end">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  updateLeadNotes(lead.id, notesDraft);
                  setFeedback("Internal notes saved.");
                }}
              >
                Save Notes
              </Button>
            </div>
          </Card>

          <Card variant="glass">
            <div className="flex items-start gap-2.5 text-[12px] text-[rgba(244,241,234,0.7)]">
              <ShieldCheck className="w-4 h-4 text-[#2be3a0] shrink-0 mt-0.5" />
              <span>
                Source Place ID:{" "}
                <span className="font-tech text-[#f4f1ea]">
                  {lead.googlePlaceId || "Manual / OSM"}
                </span>
                . Places metadata observes a 30-day retention refresh cycle.
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
