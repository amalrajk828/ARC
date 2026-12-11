"use client";

import React, { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { OPT_OUT_FOOTER_TEMPLATE } from "@/lib/constants";
import {
  composeGroundedDraftBody,
  INITIAL_APP_SETTINGS,
  INITIAL_CATEGORY_CONFIGS,
  INITIAL_DISCOVERY_RUNS,
  INITIAL_DRAFTS,
  INITIAL_EMAIL_LOGS,
  INITIAL_LEADS,
  INITIAL_PRICING_PACKAGES,
  INITIAL_SEARCH_LOCATIONS,
  INITIAL_SUPPRESSION_LIST,
} from "@/lib/sample-data";
import type {
  AppSettingsConfig,
  CategorySearchConfig,
  DiscoveryRunRecord,
  EmailDraftRecord,
  EmailLogRecord,
  LeadCategory,
  LeadRecord,
  LeadStatus,
  PackagePricingConfig,
  SearchLocationConfig,
  SuppressionRecord,
} from "@/lib/types";

interface ActionResult {
  ok: boolean;
  message: string;
}

interface SampleDataContextValue {
  leads: LeadRecord[];
  drafts: EmailDraftRecord[];
  emailLogs: EmailLogRecord[];
  suppressionList: SuppressionRecord[];
  locations: SearchLocationConfig[];
  categories: CategorySearchConfig[];
  packages: PackagePricingConfig[];
  settings: AppSettingsConfig;
  discoveryRuns: DiscoveryRunRecord[];
  sentTodayCount: number;
  dailySendRemaining: number;
  updateLeadPackage: (leadId: string, packageSlug: string, customQuoteInr?: number | null) => void;
  updateLeadNotes: (leadId: string, notes: string) => void;
  updateLeadStatus: (leadId: string, status: LeadStatus) => void;
  runLeadAudit: (leadId: string) => Promise<ActionResult>;
  createOrRegenerateDraft: (leadId: string) => Promise<ActionResult>;
  updateDraftContent: (draftId: string, subject: string, bodyText: string) => Promise<void>;
  approveDraft: (draftId: string) => Promise<ActionResult>;
  rejectDraft: (draftId: string, reason: string) => Promise<ActionResult>;
  sendApprovedDraft: (draftId: string) => Promise<ActionResult>;
  optOutByToken: (token: string) => { ok: boolean; businessName?: string; email?: string };
  toggleLocation: (locationId: string) => void;
  addLocation: (loc: {
    name: string;
    district: string;
    state: string;
    radiusMeters: number;
  }) => ActionResult;
  toggleCategory: (category: LeadCategory) => void;
  updateCategoryKeywords: (category: LeadCategory, keywords: string[]) => void;
  updatePackage: (
    slug: string,
    patch: Partial<Pick<PackagePricingConfig, "startingPriceInr" | "quoteManually" | "tagline" | "isActive">>
  ) => void;
  updateSettings: (patch: Partial<AppSettingsConfig>) => void;
  simulateDiscoveryRun: (locationId: string, category: LeadCategory) => Promise<ActionResult>;
  resetDemoData: () => void;
}

const STORAGE_KEY = "arc_lead_desk_frontend_v1";

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

const SampleDataContext = createContext<SampleDataContextValue | null>(null);

interface PersistedState {
  leads: LeadRecord[];
  drafts: EmailDraftRecord[];
  emailLogs: EmailLogRecord[];
  suppressionList: SuppressionRecord[];
  locations: SearchLocationConfig[];
  categories: CategorySearchConfig[];
  packages: PackagePricingConfig[];
  settings: AppSettingsConfig;
  discoveryRuns: DiscoveryRunRecord[];
}

const DEFAULT_STATE: PersistedState = {
  leads: INITIAL_LEADS,
  drafts: INITIAL_DRAFTS,
  emailLogs: INITIAL_EMAIL_LOGS,
  suppressionList: INITIAL_SUPPRESSION_LIST,
  locations: INITIAL_SEARCH_LOCATIONS,
  categories: INITIAL_CATEGORY_CONFIGS,
  packages: INITIAL_PRICING_PACKAGES,
  settings: INITIAL_APP_SETTINGS,
  discoveryRuns: INITIAL_DISCOVERY_RUNS,
};

let clientStateCache: PersistedState = DEFAULT_STATE;
let hasHydratedStorage = false;
const listeners = new Set<() => void>();

function getSnapshot(): PersistedState {
  if (typeof window !== "undefined" && !hasHydratedStorage) {
    hasHydratedStorage = true;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        clientStateCache = { ...DEFAULT_STATE, ...JSON.parse(raw) };
      }
    } catch {
      // ignore corrupted storage
    }
  }
  return clientStateCache;
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_STATE;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function updatePersistedState(updater: (prev: PersistedState) => PersistedState) {
  const prev = getSnapshot();
  const next = updater(prev);
  clientStateCache = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  listeners.forEach((fn) => fn());
}

export function SampleDataProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setState = updatePersistedState;

  const todayKey = getTodayKey();
  const sentTodayCount = useMemo(
    () => state.emailLogs.filter((l) => l.sentDayKey === todayKey && l.status === "SENT").length,
    [state.emailLogs, todayKey]
  );

  const dailySendRemaining = Math.max(0, state.settings.dailySendLimit - sentTodayCount);

  const isSuppressed = (email: string | null, domain: string | null): boolean => {
    const cleanEmail = email?.trim().toLowerCase();
    const cleanDomain = domain?.trim().toLowerCase();
    return state.suppressionList.some(
      (s) =>
        (cleanEmail && s.email?.toLowerCase() === cleanEmail) ||
        (cleanDomain && s.domain?.toLowerCase() === cleanDomain)
    );
  };

  const updateLeadPackage = (
    leadId: string,
    packageSlug: string,
    customQuoteInr?: number | null
  ) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) =>
        lead.id === leadId
          ? {
              ...lead,
              recommendedPackageSlug: packageSlug,
              customQuoteInr: customQuoteInr !== undefined ? customQuoteInr : lead.customQuoteInr,
            }
          : lead
      ),
    }));
  };

  const updateLeadNotes = (leadId: string, notes: string) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) => (lead.id === leadId ? { ...lead, notes } : lead)),
    }));
  };

  const updateLeadStatus = (leadId: string, status: LeadStatus) => {
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) => (lead.id === leadId ? { ...lead, status } : lead)),
    }));
  };

  const runLeadAudit = async (leadId: string): Promise<ActionResult> => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      leads: prev.leads.map((lead) =>
        lead.id === leadId ? { ...lead, lastAuditedAt: now } : lead
      ),
    }));
    return { ok: true, message: "Website audit checks refreshed." };
  };

  const createOrRegenerateDraft = async (leadId: string): Promise<ActionResult> => {
    const lead = state.leads.find((l) => l.id === leadId);
    if (!lead) return { ok: false, message: "Lead not found." };
    if (lead.status === "DISQUALIFIED") {
      return { ok: false, message: "Disqualified leads cannot receive outreach emails." };
    }
    if (!lead.publicEmail) {
      return { ok: false, message: "Add or verify a public business email before drafting." };
    }
    if (isSuppressed(lead.publicEmail, lead.normalizedDomain)) {
      return { ok: false, message: "Blocked: this business or email is in the opt-out list." };
    }
    if (lead.lastEmailedAt || state.emailLogs.some((e) => e.leadId === lead.id && e.status === "SENT")) {
      return { ok: false, message: "Repeat emails are blocked: this business was already emailed." };
    }

    const pkg =
      state.packages.find((p) => p.slug === lead.recommendedPackageSlug) || state.packages[2];
    const token = `opt-${lead.id}-${Date.now().toString(36)}`;
    const { subject, bodyText } = composeGroundedDraftBody(lead, pkg, state.settings, token);

    const existingPending = state.drafts.find(
      (d) => d.leadId === lead.id && (d.status === "PENDING_REVIEW" || d.status === "APPROVED")
    );

    const now = new Date().toISOString();
    setState((prev) => {
      const nextDrafts = existingPending
        ? prev.drafts.map((d) =>
            d.id === existingPending.id
              ? {
                  ...d,
                  subject,
                  bodyText,
                  detectedProblemsUsed: lead.problemsFound,
                  aiProvider: prev.settings.aiProvider,
                  status: "PENDING_REVIEW" as const,
                  approvedAt: null,
                  updatedAt: now,
                }
              : d
          )
        : [
            {
              id: `draft-${Date.now().toString(36)}`,
              leadId: lead.id,
              auditId: lead.latestAudit?.id ?? null,
              recipientEmail: lead.publicEmail!,
              subject,
              bodyText,
              optOutToken: token,
              detectedProblemsUsed: lead.problemsFound,
              aiProvider: prev.settings.aiProvider,
              aiModel: prev.settings.aiProvider === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini",
              status: "PENDING_REVIEW" as const,
              reviewedAt: null,
              rejectionReason: null,
              approvedAt: null,
              createdAt: now,
              updatedAt: now,
            },
            ...prev.drafts,
          ];

      return {
        ...prev,
        drafts: nextDrafts,
        leads: prev.leads.map((l) =>
          l.id === lead.id ? { ...l, status: "DRAFT_PENDING" } : l
        ),
      };
    });

    return { ok: true, message: "Draft generated strictly from detected website problems." };
  };

  const updateDraftContent = async (draftId: string, subject: string, bodyText: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId ? { ...d, subject, bodyText, updatedAt: now } : d
      ),
    }));
  };

  const approveDraft = async (draftId: string): Promise<ActionResult> => {
    const draft = state.drafts.find((d) => d.id === draftId);
    if (!draft) return { ok: false, message: "Draft not found." };
    if (!draft.bodyText.includes(OPT_OUT_FOOTER_TEMPLATE.slice(0, 24)) && !draft.bodyText.toLowerCase().includes("opt out")) {
      return { ok: false, message: "Opt-out instruction must remain in the email before approval." };
    }
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId
          ? { ...d, status: "APPROVED", approvedAt: now, reviewedAt: now, updatedAt: now }
          : d
      ),
      leads: prev.leads.map((l) =>
        l.id === draft.leadId ? { ...l, status: "APPROVED" } : l
      ),
    }));
    return { ok: true, message: "Draft approved. Ready to send." };
  };

  const rejectDraft = async (draftId: string, reason: string): Promise<ActionResult> => {
    const draft = state.drafts.find((d) => d.id === draftId);
    if (!draft) return { ok: false, message: "Draft not found." };
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId
          ? {
              ...d,
              status: "REJECTED",
              rejectionReason: reason || "Rejected during review",
              reviewedAt: now,
              updatedAt: now,
            }
          : d
      ),
      leads: prev.leads.map((l) =>
        l.id === draft.leadId ? { ...l, status: "REJECTED" } : l
      ),
    }));
    return { ok: true, message: "Draft rejected." };
  };

  const sendApprovedDraft = async (draftId: string): Promise<ActionResult> => {
    const draft = state.drafts.find((d) => d.id === draftId);
    if (!draft) return { ok: false, message: "Draft not found." };
    if (draft.status !== "APPROVED") {
      return { ok: false, message: "Approval required before sending." };
    }
    const lead = state.leads.find((l) => l.id === draft.leadId);
    if (!lead) return { ok: false, message: "Associated lead not found." };
    if (isSuppressed(draft.recipientEmail, lead.normalizedDomain)) {
      return { ok: false, message: "Blocked: recipient is in Suppression / Opt-Out list." };
    }
    if (
      state.emailLogs.some(
        (e) =>
          (e.leadId === lead.id || e.recipientEmail.toLowerCase() === draft.recipientEmail.toLowerCase()) &&
          e.status === "SENT"
      )
    ) {
      return { ok: false, message: "Blocked: repeat email already sent to this business." };
    }
    if (sentTodayCount >= state.settings.dailySendLimit) {
      return {
        ok: false,
        message: `Daily sending limit (${state.settings.dailySendLimit}) reached for today.`,
      };
    }

    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      drafts: prev.drafts.map((d) =>
        d.id === draftId ? { ...d, status: "SENT", updatedAt: now } : d
      ),
      leads: prev.leads.map((l) =>
        l.id === draft.leadId ? { ...l, status: "SENT", lastEmailedAt: now } : l
      ),
      emailLogs: [
        {
          id: `log-${Date.now().toString(36)}`,
          leadId: draft.leadId,
          draftId: draft.id,
          recipientEmail: draft.recipientEmail,
          subject: draft.subject,
          gmailMessageId: `arc_msg_${Date.now().toString(36)}`,
          status: "SENT",
          sentDayKey: todayKey,
          sentAt: now,
        },
        ...prev.emailLogs,
      ],
    }));

    return { ok: true, message: "Approved email marked sent and logged." };
  };

  const optOutByToken = (token: string) => {
    const draft = state.drafts.find((d) => d.optOutToken === token);
    if (!draft) {
      return { ok: false };
    }
    const lead = state.leads.find((l) => l.id === draft.leadId);
    const now = new Date().toISOString();
    setState((prev) => {
      const alreadySuppressed = prev.suppressionList.some(
        (s) => s.email?.toLowerCase() === draft.recipientEmail.toLowerCase()
      );
      return {
        ...prev,
        suppressionList: alreadySuppressed
          ? prev.suppressionList
          : [
              {
                id: `sup-${Date.now().toString(36)}`,
                email: draft.recipientEmail,
                domain: lead?.normalizedDomain ?? null,
                reason: "OPT_OUT_LINK",
                sourceLeadName: lead?.businessName ?? null,
                optedOutAt: now,
              },
              ...prev.suppressionList,
            ],
        leads: prev.leads.map((l) =>
          l.id === draft.leadId ? { ...l, status: "OPTED_OUT" } : l
        ),
        drafts: prev.drafts.map((d) =>
          d.leadId === draft.leadId && d.status !== "SENT"
            ? { ...d, status: "CANCELLED", updatedAt: now }
            : d
        ),
      };
    });
    return {
      ok: true,
      businessName: lead?.businessName,
      email: draft.recipientEmail,
    };
  };

  const toggleLocation = (locationId: string) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((loc) =>
        loc.id === locationId ? { ...loc, isActive: !loc.isActive } : loc
      ),
    }));
  };

  const addLocation = (loc: {
    name: string;
    district: string;
    state: string;
    radiusMeters: number;
  }): ActionResult => {
    const trimmedName = loc.name.trim();
    if (!trimmedName) return { ok: false, message: "Location name is required." };
    const exists = state.locations.some(
      (l) =>
        l.name.toLowerCase() === trimmedName.toLowerCase() &&
        l.district.toLowerCase() === loc.district.trim().toLowerCase()
    );
    if (exists) return { ok: false, message: "This location is already configured." };

    setState((prev) => ({
      ...prev,
      locations: [
        ...prev.locations,
        {
          id: `loc-${Date.now().toString(36)}`,
          name: trimmedName,
          district: loc.district.trim() || trimmedName,
          state: loc.state.trim() || "Kerala",
          queryRegion: `${trimmedName}, ${loc.district.trim() || trimmedName}, ${loc.state.trim() || "Kerala"}, India`,
          radiusMeters: loc.radiusMeters,
          priorityOrder: prev.locations.length + 1,
          isActive: true,
          lastSearchedAt: null,
        },
      ],
    }));
    return { ok: true, message: `${trimmedName} added to search locations.` };
  };

  const toggleCategory = (category: LeadCategory) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.category === category ? { ...c, isActive: !c.isActive } : c
      ),
    }));
  };

  const updateCategoryKeywords = (category: LeadCategory, keywords: string[]) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.category === category ? { ...c, searchKeywords: keywords } : c
      ),
    }));
  };

  const updatePackage = (
    slug: string,
    patch: Partial<Pick<PackagePricingConfig, "startingPriceInr" | "quoteManually" | "tagline" | "isActive">>
  ) => {
    setState((prev) => ({
      ...prev,
      packages: prev.packages.map((p) => (p.slug === slug ? { ...p, ...patch } : p)),
    }));
  };

  const updateSettings = (patch: Partial<AppSettingsConfig>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const simulateDiscoveryRun = async (
    locationId: string,
    category: LeadCategory
  ): Promise<ActionResult> => {
    const loc = state.locations.find((l) => l.id === locationId);
    const cat = state.categories.find((c) => c.category === category);
    if (!loc || !cat) return { ok: false, message: "Select a valid location and category." };

    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((l) =>
        l.id === locationId ? { ...l, lastSearchedAt: now } : l
      ),
      discoveryRuns: [
        {
          id: `run-${Date.now().toString(36)}`,
          triggerSource: "MANUAL",
          locationLabel: loc.name,
          categoryLabel: cat.displayName,
          placesFetched: 18,
          newLeadsCreated: 4,
          duplicatesSkipped: 10,
          disqualifiedCount: 4,
          status: "COMPLETED",
          startedAt: now,
        },
        ...prev.discoveryRuns,
      ],
    }));

    return {
      ok: true,
      message: `Discovery run logged for ${cat.displayName} in ${loc.name}.`,
    };
  };

  const resetDemoData = () => {
    setState(() => DEFAULT_STATE);
  };

  return (
    <SampleDataContext.Provider
      value={{
        ...state,
        sentTodayCount,
        dailySendRemaining,
        updateLeadPackage,
        updateLeadNotes,
        updateLeadStatus,
        runLeadAudit,
        createOrRegenerateDraft,
        updateDraftContent,
        approveDraft,
        rejectDraft,
        sendApprovedDraft,
        optOutByToken,
        toggleLocation,
        addLocation,
        toggleCategory,
        updateCategoryKeywords,
        updatePackage,
        updateSettings,
        simulateDiscoveryRun,
        resetDemoData,
      }}
    >
      {children}
    </SampleDataContext.Provider>
  );
}

export function useSampleData() {
  const ctx = useContext(SampleDataContext);
  if (!ctx) throw new Error("useSampleData must be used inside SampleDataProvider");
  return ctx;
}
