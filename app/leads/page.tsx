"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  ExternalLink,
  Filter,
  LayoutGrid,
  MailPlus,
  Search,
  Table2,
} from "lucide-react";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import { PriorityBadge, ProblemPill, StatusBadge } from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionHeading from "@/components/ui/SectionHeading";
import SpecTable from "@/components/ui/SpecTable";
import {
  ALL_CATEGORIES,
  ALL_PROBLEMS,
  CATEGORY_LABELS,
  PROBLEM_LABELS,
  STATUS_LABELS,
} from "@/lib/constants";
import { formatInr, formatRelativeDaysLeft } from "@/lib/format";
import type { LeadCategory, LeadStatus, PriorityLevel, WebsiteProblem } from "@/lib/types";

function LeadsDirectoryContent() {
  const searchParams = useSearchParams();
  const initialLocation = searchParams.get("location") || "ALL";
  const { leads, packages, createOrRegenerateDraft } = useSampleData();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<LeadCategory | "ALL">("ALL");
  const [locationFilter, setLocationFilter] = useState<string>(initialLocation);
  const [priorityFilter, setPriorityFilter] = useState<PriorityLevel | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "ALL">("ALL");
  const [problemFilter, setProblemFilter] = useState<WebsiteProblem | "ALL">("ALL");
  const [onlyWithEmail, setOnlyWithEmail] = useState(false);
  const [includeDisqualified, setIncludeDisqualified] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "cards">("table");
  const [feedback, setFeedback] = useState<string | null>(null);

  const uniqueLocations = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => {
      const part = l.locationText.split(",")[0]?.trim();
      if (part) set.add(part);
    });
    return Array.from(set).sort();
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads
      .filter((l) => {
        if (!includeDisqualified && l.status === "DISQUALIFIED" && statusFilter !== "DISQUALIFIED") {
          return false;
        }
        if (categoryFilter !== "ALL" && l.category !== categoryFilter) return false;
        if (
          locationFilter !== "ALL" &&
          !l.locationText.toLowerCase().includes(locationFilter.toLowerCase())
        ) {
          return false;
        }
        if (priorityFilter !== "ALL" && l.priority !== priorityFilter) return false;
        if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
        if (problemFilter !== "ALL" && !l.problemsFound.includes(problemFilter)) return false;
        if (onlyWithEmail && !l.publicEmail) return false;
        if (q) {
          const hay = [
            l.businessName,
            l.locationText,
            l.websiteUrl || "",
            l.publicEmail || "",
            l.phone || "",
            CATEGORY_LABELS[l.category],
          ]
            .join(" ")
            .toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.leadScore - a.leadScore);
  }, [
    leads,
    includeDisqualified,
    categoryFilter,
    locationFilter,
    priorityFilter,
    statusFilter,
    problemFilter,
    onlyWithEmail,
    query,
  ]);

  const handleDraft = async (leadId: string) => {
    const res = await createOrRegenerateDraft(leadId);
    setFeedback(res.message);
  };

  const clearFilters = () => {
    setQuery("");
    setCategoryFilter("ALL");
    setLocationFilter("ALL");
    setPriorityFilter("ALL");
    setStatusFilter("ALL");
    setProblemFilter("ALL");
    setOnlyWithEmail(false);
    setIncludeDisqualified(false);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Lead Directory"
        title="Qualified Website Leads"
        description="Filter discovered businesses by category, Malappuram/Kerala location, detected website problems, priority, and email readiness."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] font-tech text-[11px] uppercase tracking-[0.12em] border cursor-pointer ${
                viewMode === "table"
                  ? "bg-[#f4f1ea] text-[#04121c] border-[#f4f1ea]"
                  : "bg-transparent text-[#f4f1ea] border-[rgba(244,241,234,0.28)]"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" /> Table
            </button>
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[2px] font-tech text-[11px] uppercase tracking-[0.12em] border cursor-pointer ${
                viewMode === "cards"
                  ? "bg-[#f4f1ea] text-[#04121c] border-[#f4f1ea]"
                  : "bg-transparent text-[#f4f1ea] border-[rgba(244,241,234,0.28)]"
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Cards
            </button>
          </div>
        }
      />

      {feedback && (
        <div className="border border-[rgba(56,166,255,0.4)] bg-[#071b29] px-4 py-3 text-[13px] text-[#f4f1ea] flex items-center justify-between">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="font-tech text-[11px] uppercase tracking-[0.12em] underline cursor-pointer"
          >
            Close
          </button>
        </div>
      )}

      <Card variant="glass" padding="default">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-[rgba(244,241,234,0.5)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search business, email, domain, phone..."
              className="arc-input w-full pl-10 pr-3.5 py-2"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as LeadCategory | "ALL")}
            aria-label="Filter by category"
            className="arc-select px-3 py-2"
          >
            <option value="ALL">All 10 Categories</option>
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>

          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter by location"
            className="arc-select px-3 py-2"
          >
            <option value="ALL">All Locations</option>
            <option value="Malappuram">Malappuram District</option>
            <option value="Kerala">All Kerala</option>
            {uniqueLocations.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityLevel | "ALL")}
            aria-label="Filter by priority"
            className="arc-select px-3 py-2"
          >
            <option value="ALL">All Priorities</option>
            <option value="HIGH">High Priority</option>
            <option value="MEDIUM">Medium Priority</option>
            <option value="LOW">Low Priority</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as LeadStatus | "ALL")}
            aria-label="Filter by status"
            className="arc-select px-3 py-2"
          >
            <option value="ALL">All Active Statuses</option>
            {(Object.keys(STATUS_LABELS) as LeadStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABELS[st]}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 pt-3 border-t border-[rgba(244,241,234,0.12)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 font-tech text-[11px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.68)]">
              <Filter className="w-3.5 h-3.5 text-[#38a6ff]" />
              <span>Problem:</span>
            </div>
            <select
              value={problemFilter}
              onChange={(e) => setProblemFilter(e.target.value as WebsiteProblem | "ALL")}
              aria-label="Filter by website problem"
              className="arc-select px-2.5 py-1.5 text-[12.5px]"
            >
              <option value="ALL">Any Website Problem</option>
              {ALL_PROBLEMS.map((prob) => (
                <option key={prob} value={prob}>
                  {PROBLEM_LABELS[prob]}
                </option>
              ))}
            </select>

            <label className="inline-flex items-center gap-1.5 text-[12.5px] text-[#f4f1ea] cursor-pointer">
              <input
                type="checkbox"
                checked={onlyWithEmail}
                onChange={(e) => setOnlyWithEmail(e.target.checked)}
                className="accent-[#2be3a0]"
              />
              Has public email
            </label>

            <label className="inline-flex items-center gap-1.5 text-[12.5px] text-[rgba(244,241,234,0.68)] cursor-pointer">
              <input
                type="checkbox"
                checked={includeDisqualified}
                onChange={(e) => setIncludeDisqualified(e.target.checked)}
                className="accent-[#38a6ff]"
              />
              Include disqualified
            </label>
          </div>

          <div className="flex items-center gap-4 text-[12px]">
            <span className="font-tech text-[rgba(244,241,234,0.72)]">
              Showing <strong className="text-[#f4f1ea]">{filteredLeads.length}</strong> leads
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="font-tech text-[11px] uppercase tracking-[0.12em] text-[#38a6ff] hover:underline cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        </div>
      </Card>

      {filteredLeads.length === 0 ? (
        <Card variant="stone" className="text-center py-12">
          <p className="font-sign text-[26px] font-bold text-[#f4f1ea]">
            No matching leads found
          </p>
          <p className="text-[14px] text-[rgba(244,241,234,0.7)] mt-1">
            Adjust your category, location, or problem filters to view more prospects.
          </p>
          <div className="mt-5">
            <Button variant="secondary" onClick={clearFilters}>
              Clear all filters
            </Button>
          </div>
        </Card>
      ) : viewMode === "table" ? (
        <SpecTable
          headers={[
            "Business",
            "Category & Location",
            "Contact & Website",
            "Problems Found",
            "Package",
            "Priority",
            "Status",
            "Actions",
          ]}
        >
          {filteredLeads.map((lead) => {
            const pkg = packages.find((p) => p.slug === lead.recommendedPackageSlug);
            const priceLabel = pkg
              ? formatInr(
                  lead.customQuoteInr ?? pkg.startingPriceInr,
                  pkg.quoteManually && !lead.customQuoteInr
                )
              : "—";

            return (
              <tr key={lead.id}>
                <td className="max-w-[210px]">
                  <Link
                    href={`/leads/${lead.id}`}
                    className="font-semibold text-[#f4f1ea] hover:underline block"
                  >
                    {lead.businessName}
                  </Link>
                  <div className="font-tech text-[11px] text-[rgba(244,241,234,0.55)] mt-0.5">
                    Score {lead.leadScore} · {formatRelativeDaysLeft(lead.placesDataExpiresAt)}
                  </div>
                </td>
                <td className="whitespace-nowrap">
                  <div className="text-[13px] font-medium text-[#f4f1ea]">
                    {CATEGORY_LABELS[lead.category]}
                  </div>
                  <div className="text-[12px] text-[rgba(244,241,234,0.62)]">{lead.locationText}</div>
                </td>
                <td className="text-[12px] max-w-[220px]">
                  {lead.websiteUrl ? (
                    <a
                      href={lead.websiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#38a6ff] hover:underline inline-flex items-center gap-1 truncate max-w-[200px]"
                    >
                      <span>{lead.normalizedDomain}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  ) : (
                    <span className="font-tech text-[11px] uppercase text-[#ffc233]">
                      No website listed
                    </span>
                  )}
                  <div className="text-[rgba(244,241,234,0.75)] truncate mt-0.5">
                    {lead.publicEmail || "No public email yet"}
                  </div>
                  <div className="font-tech text-[11px] text-[rgba(244,241,234,0.55)]">
                    {lead.phone || "—"}
                  </div>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1 max-w-[230px]">
                    {lead.problemsFound.length > 0 ? (
                      lead.problemsFound.map((p) => <ProblemPill key={p} problem={p} />)
                    ) : (
                      <span className="text-[12px] text-[rgba(244,241,234,0.5)]">None detected</span>
                    )}
                  </div>
                </td>
                <td className="whitespace-nowrap">
                  <div className="text-[13px] font-medium text-[#f4f1ea]">
                    {pkg?.name ?? lead.recommendedPackageSlug}
                  </div>
                  <div className="font-tech text-[12px] text-[#2be3a0]">
                    {priceLabel}
                  </div>
                </td>
                <td>
                  <PriorityBadge priority={lead.priority} />
                </td>
                <td>
                  <StatusBadge status={lead.status} />
                </td>
                <td>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/leads/${lead.id}`}
                      className="px-2.5 py-1 border border-[rgba(244,241,234,0.3)] text-[#f4f1ea] font-tech text-[10.5px] uppercase tracking-[0.1em] hover:bg-[#f4f1ea] hover:text-[#04121c] transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      Audit <ArrowUpRight className="w-3 h-3" />
                    </Link>
                    {lead.publicEmail &&
                      lead.status !== "DISQUALIFIED" &&
                      lead.status !== "OPTED_OUT" &&
                      lead.status !== "SENT" && (
                        <button
                          type="button"
                          onClick={() => handleDraft(lead.id)}
                          title="Draft email strictly from audit findings"
                          className="p-1.5 border border-[rgba(244,241,234,0.22)] hover:border-[#38a6ff] text-[#38a6ff] cursor-pointer"
                        >
                          <MailPlus className="w-3.5 h-3.5" />
                        </button>
                      )}
                  </div>
                </td>
              </tr>
            );
          })}
        </SpecTable>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLeads.map((lead) => {
            const pkg = packages.find((p) => p.slug === lead.recommendedPackageSlug);
            const priceLabel = pkg
              ? formatInr(
                  lead.customQuoteInr ?? pkg.startingPriceInr,
                  pkg.quoteManually && !lead.customQuoteInr
                )
              : "—";

            return (
              <div
                key={lead.id}
                className="border-t border-[rgba(244,241,234,0.24)] pt-4 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <PriorityBadge priority={lead.priority} />
                    <StatusBadge status={lead.status} />
                  </div>
                  <Link
                    href={`/leads/${lead.id}`}
                    className="font-sign text-[24px] font-bold text-[#f4f1ea] hover:underline block mt-2 leading-tight"
                  >
                    {lead.businessName}
                  </Link>
                  <p className="text-[12.5px] text-[rgba(244,241,234,0.68)] mt-1">
                    {CATEGORY_LABELS[lead.category]} · {lead.locationText}
                  </p>

                  <div className="mt-3 text-[12.5px] space-y-1 text-[rgba(244,241,234,0.78)]">
                    <div className="truncate">
                      <strong className="text-[#f4f1ea]">Site:</strong>{" "}
                      {lead.normalizedDomain || "Missing website"}
                    </div>
                    <div className="truncate">
                      <strong className="text-[#f4f1ea]">Email:</strong>{" "}
                      {lead.publicEmail || "Not available"}
                    </div>
                    <div>
                      <strong className="text-[#f4f1ea]">Phone:</strong> {lead.phone || "—"}
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {lead.problemsFound.map((p) => (
                      <ProblemPill key={p} problem={p} />
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[rgba(244,241,234,0.12)] flex items-center justify-between gap-2">
                  <div>
                    <div className="font-tech text-[10.5px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.6)]">
                      {pkg?.name}
                    </div>
                    <div className="font-sign text-[22px] font-extrabold text-[#2be3a0]">
                      {priceLabel}
                    </div>
                  </div>
                  <Button href={`/leads/${lead.id}`} variant="secondary" size="sm" withArrow>
                    Audit
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function LeadsPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center font-tech text-[12px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.6)]">
          Loading leads directory...
        </div>
      }
    >
      <LeadsDirectoryContent />
    </Suspense>
  );
}
