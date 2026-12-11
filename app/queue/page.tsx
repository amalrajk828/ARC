"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Ban,
  CheckCircle2,
  RefreshCw,
  Send,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import { ProblemPill } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionHeading from "@/components/ui/SectionHeading";
import SpecTable from "@/components/ui/SpecTable";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatShortDate } from "@/lib/format";
import type { EmailDraftRecord, EmailDraftStatus, LeadRecord } from "@/lib/types";

type QueueTab = "PENDING_REVIEW" | "APPROVED" | "SENT" | "REJECTED" | "SUPPRESSION";

function DraftReviewWorkbench({
  activeDraft,
  activeLead,
  onSaveEdits,
  onApprove,
  onApproveAndSend,
  onSendApproved,
  onReject,
  onRegenerate,
}: {
  activeDraft: EmailDraftRecord;
  activeLead: LeadRecord;
  onSaveEdits: (draftId: string, subject: string, bodyText: string) => void;
  onApprove: (draftId: string, subject: string, bodyText: string) => void;
  onApproveAndSend: (draftId: string, subject: string, bodyText: string) => void;
  onSendApproved: (draftId: string) => void;
  onReject: (draftId: string, reason: string) => void;
  onRegenerate: (leadId: string) => void;
}) {
  const [subjectEdit, setSubjectEdit] = useState(activeDraft.subject);
  const [bodyEdit, setBodyEdit] = useState(activeDraft.bodyText);
  const [rejectReason, setRejectReason] = useState("");

  return (
    <div className="lg:col-span-8 space-y-5">
      <Card variant="white" crimsonRail accentColor="blue">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[rgba(244,241,234,0.14)]">
          <div>
            <div className="font-tech text-[10.5px] uppercase tracking-[0.14em] text-[#38a6ff]">
              Evidence-Grounded Email Review
            </div>
            <h2 className="font-sign text-[28px] font-extrabold text-[#f4f1ea] mt-0.5 leading-tight">
              {activeLead.businessName}
            </h2>
            <div className="text-[12.5px] text-[rgba(244,241,234,0.68)] mt-0.5">
              {activeLead.locationText} · To:{" "}
              <span className="font-tech text-[#f4f1ea]">
                {activeDraft.recipientEmail}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href={`/leads/${activeLead.id}`}
              className="font-tech text-[11px] uppercase tracking-[0.12em] text-[#38a6ff] hover:underline"
            >
              Inspect audit
            </Link>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onRegenerate(activeLead.id)}
            >
              <RefreshCw className="w-3.5 h-3.5" /> Regenerate
            </Button>
          </div>
        </div>

        <div className="my-4 bg-[#04121c] border border-[rgba(244,241,234,0.14)] p-3.5">
          <div className="font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)] mb-2">
            Only Problems Actually Detected (Email Grounding)
          </div>
          <div className="flex flex-wrap gap-1.5">
            {activeDraft.detectedProblemsUsed.map((p) => (
              <ProblemPill key={p} problem={p} />
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="draft-subject"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Subject Line
            </label>
            <input
              id="draft-subject"
              type="text"
              value={subjectEdit}
              onChange={(e) => setSubjectEdit(e.target.value)}
              className="arc-input w-full px-3.5 py-2 font-medium"
            />
          </div>

          <div>
            <label
              htmlFor="draft-body"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Email Body (Includes Mandatory Opt-Out Line)
            </label>
            <textarea
              id="draft-body"
              rows={13}
              value={bodyEdit}
              onChange={(e) => setBodyEdit(e.target.value)}
              className="arc-textarea w-full p-3.5 leading-relaxed"
            />
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-[rgba(244,241,234,0.14)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSaveEdits(activeDraft.id, subjectEdit, bodyEdit)}
            >
              Save Edits
            </Button>
            {activeDraft.status === "PENDING_REVIEW" && (
              <>
                <Button
                  variant="dark"
                  size="sm"
                  onClick={() => onApprove(activeDraft.id, subjectEdit, bodyEdit)}
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#2be3a0]" /> Approve Only
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => onApproveAndSend(activeDraft.id, subjectEdit, bodyEdit)}
                >
                  <Send className="w-3.5 h-3.5" /> Approve &amp; Send
                </Button>
              </>
            )}
            {activeDraft.status === "APPROVED" && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => onSendApproved(activeDraft.id)}
              >
                <Send className="w-3.5 h-3.5" /> Send Approved
              </Button>
            )}
          </div>

          {activeDraft.status !== "REJECTED" && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Rejection reason"
                className="arc-input px-3 py-1.5 text-[12px]"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  onReject(activeDraft.id, rejectReason);
                  setRejectReason("");
                }}
              >
                <XCircle className="w-3.5 h-3.5 text-[#ff6a5e]" /> Reject
              </Button>
            </div>
          )}
        </div>
      </Card>

      <Card variant="stone" padding="compact">
        <div className="flex items-center gap-2 text-[12.5px] text-[rgba(244,241,234,0.72)]">
          <Ban className="w-4 h-4 text-[#ff6a5e] shrink-0" />
          <span>
            One-click opt-out page:{" "}
            <Link
              href={`/opt-out/${activeDraft.optOutToken}`}
              className="font-tech text-[#38a6ff] underline"
            >
              /opt-out/{activeDraft.optOutToken}
            </Link>
          </span>
        </div>
      </Card>
    </div>
  );
}

export default function EmailQueuePage() {
  const {
    leads,
    drafts,
    emailLogs,
    suppressionList,
    settings,
    sentTodayCount,
    dailySendRemaining,
    updateDraftContent,
    approveDraft,
    rejectDraft,
    sendApprovedDraft,
    createOrRegenerateDraft,
  } = useSampleData();

  const [activeTab, setActiveTab] = useState<QueueTab>("PENDING_REVIEW");
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);

  const tabDrafts = useMemo(() => {
    if (activeTab === "SUPPRESSION") return [];
    const targetStatus: EmailDraftStatus =
      activeTab === "PENDING_REVIEW"
        ? "PENDING_REVIEW"
        : activeTab === "APPROVED"
        ? "APPROVED"
        : activeTab === "SENT"
        ? "SENT"
        : "REJECTED";
    return drafts.filter((d) => d.status === targetStatus);
  }, [drafts, activeTab]);

  const activeDraft = useMemo(() => {
    if (tabDrafts.length === 0) return null;
    return tabDrafts.find((d) => d.id === selectedDraftId) || tabDrafts[0];
  }, [tabDrafts, selectedDraftId]);

  const activeLead = useMemo(() => {
    if (!activeDraft) return null;
    return leads.find((l) => l.id === activeDraft.leadId) || null;
  }, [activeDraft, leads]);

  const handleSaveEdits = async (draftId: string, subject: string, bodyText: string) => {
    await updateDraftContent(draftId, subject, bodyText);
    setBanner("Draft edits saved.");
  };

  const handleApprove = async (draftId: string, subject: string, bodyText: string) => {
    await updateDraftContent(draftId, subject, bodyText);
    const res = await approveDraft(draftId);
    setBanner(res.message);
  };

  const handleApproveAndSend = async (draftId: string, subject: string, bodyText: string) => {
    await updateDraftContent(draftId, subject, bodyText);
    const appRes = await approveDraft(draftId);
    if (!appRes.ok) {
      setBanner(appRes.message);
      return;
    }
    const sendRes = await sendApprovedDraft(draftId);
    setBanner(sendRes.message);
  };

  const handleSendApproved = async (draftId: string) => {
    const sendRes = await sendApprovedDraft(draftId);
    setBanner(sendRes.message);
  };

  const handleReject = async (draftId: string, reason: string) => {
    const res = await rejectDraft(draftId, reason || "Not a fit right now");
    setBanner(res.message);
  };

  const handleRegenerate = async (leadId: string) => {
    const res = await createOrRegenerateDraft(leadId);
    setBanner(res.message);
  };

  const tabs: { key: QueueTab; label: string; count: number }[] = [
    {
      key: "PENDING_REVIEW",
      label: "Pending Review",
      count: drafts.filter((d) => d.status === "PENDING_REVIEW").length,
    },
    {
      key: "APPROVED",
      label: "Approved Ready",
      count: drafts.filter((d) => d.status === "APPROVED").length,
    },
    {
      key: "SENT",
      label: "Sent History",
      count: emailLogs.length,
    },
    {
      key: "REJECTED",
      label: "Rejected",
      count: drafts.filter((d) => d.status === "REJECTED").length,
    },
    {
      key: "SUPPRESSION",
      label: "Opt-Outs",
      count: suppressionList.length,
    },
  ];

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Human Approval Gate"
        title="Email Approval Queue"
        description="Inspect detected audit evidence, edit copy, and explicitly approve every message before outreach. Nothing is sent automatically."
        actions={
          <div className="border border-[rgba(244,241,234,0.25)] bg-[#071b29] px-4 py-2 font-tech text-[11.5px] uppercase tracking-[0.12em] text-[#f4f1ea] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#2be3a0]" />
            <span>
              Daily cap: {sentTodayCount}/{settings.dailySendLimit} ({dailySendRemaining} left)
            </span>
          </div>
        }
      />

      {banner && (
        <div className="border border-[rgba(56,166,255,0.4)] bg-[#071b29] px-4 py-3 text-[13px] text-[#f4f1ea] flex items-center justify-between gap-3">
          <span>{banner}</span>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="font-tech text-[11px] uppercase tracking-[0.12em] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setSelectedDraftId(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-[2px] font-tech text-[11.5px] uppercase tracking-[0.12em] border transition-colors cursor-pointer ${
              activeTab === tab.key
                ? "bg-[#f4f1ea] text-[#04121c] border-[#f4f1ea]"
                : "bg-transparent text-[#f4f1ea] border-[rgba(244,241,234,0.22)] hover:border-[rgba(244,241,234,0.5)]"
            }`}
          >
            <span>{tab.label}</span>
            <span className="opacity-70">({tab.count})</span>
          </button>
        ))}
      </div>

      {activeTab === "SUPPRESSION" ? (
        <SpecTable
          caption="Opt-Out & Suppression List (Never Contacted Again)"
          headers={["Email", "Domain", "Source Business", "Reason", "Opted Out"]}
        >
          {suppressionList.map((sup) => (
            <tr key={sup.id}>
              <td className="font-tech text-[12.5px] text-[#f4f1ea]">{sup.email || "—"}</td>
              <td className="font-tech text-[12.5px]">{sup.domain || "—"}</td>
              <td className="text-[#f4f1ea]">{sup.sourceLeadName || "—"}</td>
              <td className="font-tech text-[11.5px] text-[#ff6a5e]">{sup.reason}</td>
              <td className="font-tech text-[12px]">{formatShortDate(sup.optedOutAt)}</td>
            </tr>
          ))}
        </SpecTable>
      ) : activeTab === "SENT" ? (
        <SpecTable
          caption="Sent Email Log (Anti-Repeat-Email Enforced)"
          headers={["Recipient", "Subject", "Message ID", "Status", "Day Key", "Sent At"]}
        >
          {emailLogs.map((log) => (
            <tr key={log.id}>
              <td className="font-tech text-[12.5px] text-[#f4f1ea]">{log.recipientEmail}</td>
              <td className="text-[#f4f1ea]">{log.subject}</td>
              <td className="font-tech text-[12px]">{log.gmailMessageId || "—"}</td>
              <td className="font-tech text-[11.5px] text-[#2be3a0]">{log.status}</td>
              <td className="font-tech text-[12px]">{log.sentDayKey}</td>
              <td className="font-tech text-[12px]">{formatShortDate(log.sentAt)}</td>
            </tr>
          ))}
        </SpecTable>
      ) : tabDrafts.length === 0 ? (
        <Card variant="stone" className="text-center py-12">
          <p className="font-sign text-[26px] font-bold text-[#f4f1ea]">
            No drafts in {activeTab.replace("_", " ").toLowerCase()}
          </p>
          <p className="text-[13.5px] text-[rgba(244,241,234,0.68)] mt-1">
            Generate drafts from the Leads directory to review and approve outreach.
          </p>
          <div className="mt-5">
            <Button href="/leads" variant="primary" withArrow>
              Browse Leads
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-3">
            {tabDrafts.map((draft) => {
              const lead = leads.find((l) => l.id === draft.leadId);
              const isSelected = activeDraft?.id === draft.id;
              return (
                <button
                  key={draft.id}
                  type="button"
                  onClick={() => setSelectedDraftId(draft.id)}
                  className={`w-full text-left p-4 border transition-all cursor-pointer ${
                    isSelected
                      ? "bg-[#0a2131] border-[#38a6ff]"
                      : "bg-[#071b29]/65 border-[rgba(244,241,234,0.16)] hover:border-[rgba(244,241,234,0.4)]"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-tech text-[10.5px] uppercase tracking-[0.12em] text-[#38a6ff]">
                      {lead ? CATEGORY_LABELS[lead.category] : "Lead"}
                    </span>
                    <span className="font-tech text-[10.5px] text-[rgba(244,241,234,0.55)]">
                      {draft.aiProvider}
                    </span>
                  </div>
                  <div className="font-medium text-[15px] text-[#f4f1ea]">
                    {lead?.businessName || draft.recipientEmail}
                  </div>
                  <div className="font-tech text-[11.5px] text-[rgba(244,241,234,0.65)] truncate mt-0.5">
                    {draft.recipientEmail}
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {draft.detectedProblemsUsed.slice(0, 2).map((p) => (
                      <ProblemPill key={p} problem={p} />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {activeDraft && activeLead && (
            <DraftReviewWorkbench
              key={`${activeDraft.id}-${activeDraft.updatedAt}`}
              activeDraft={activeDraft}
              activeLead={activeLead}
              onSaveEdits={handleSaveEdits}
              onApprove={handleApprove}
              onApproveAndSend={handleApproveAndSend}
              onSendApproved={handleSendApproved}
              onReject={handleReject}
              onRegenerate={handleRegenerate}
            />
          )}
        </div>
      )}
    </div>
  );
}
