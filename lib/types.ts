export type LeadCategory =
  | "RESTAURANTS"
  | "HOTELS_RESORTS"
  | "CLINICS_HOSPITALS"
  | "REAL_ESTATE"
  | "EDUCATION"
  | "RETAIL"
  | "STARTUPS"
  | "CONSTRUCTION"
  | "TRAVEL_AGENCIES"
  | "MANUFACTURERS";

export type PriorityLevel = "HIGH" | "MEDIUM" | "LOW";

export type LeadStatus =
  | "NEW"
  | "AUDITED"
  | "READY_FOR_EMAIL"
  | "DRAFT_PENDING"
  | "APPROVED"
  | "SENT"
  | "REPLIED"
  | "CONVERTED"
  | "REJECTED"
  | "OPTED_OUT"
  | "DISQUALIFIED";

export type WebsiteProblem =
  | "MISSING_WEBSITE"
  | "OUTDATED_DESIGN"
  | "POOR_MOBILE"
  | "SLOW_LOADING"
  | "BROKEN_LINKS"
  | "NO_ENQUIRY_FORM"
  | "NEEDS_BOOKING"
  | "NEEDS_ECOMMERCE";

export type DiscoverySource =
  | "GOOGLE_PLACES"
  | "OPENSTREETMAP"
  | "MANUAL"
  | "CSV_IMPORT";

export type EmailDraftStatus =
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "SENT"
  | "FAILED"
  | "CANCELLED";

export interface BrokenLinkSample {
  url: string;
  status: number | string;
}

export interface WebsiteAuditRecord {
  id: string;
  leadId: string;
  auditedUrl: string | null;
  hasWebsite: boolean;
  httpStatus: number | null;
  finalUrl: string | null;
  hasSsl: boolean | null;
  ttfbMs: number | null;
  psiMobileScore: number | null;
  psiDesktopScore: number | null;
  lcpMs: number | null;
  hasViewportMeta: boolean | null;
  isMobileFriendly: boolean | null;
  hasEnquiryForm: boolean | null;
  hasBookingSystem: boolean | null;
  hasEcommerceCart: boolean | null;
  brokenLinksCount: number;
  brokenLinksSample: BrokenLinkSample[];
  outdatedSignals: string[];
  detectedProblems: WebsiteProblem[];
  evidenceSummary: Record<string, string>;
  computedScore: number;
  disqualifiedReason: string | null;
  createdAt: string;
}

export interface LeadRecord {
  id: string;
  businessName: string;
  category: LeadCategory;
  locationText: string;
  searchLocationId: string | null;
  formattedAddress: string | null;
  websiteUrl: string | null;
  normalizedDomain: string | null;
  publicEmail: string | null;
  emailSource: string | null;
  phone: string | null;
  source: DiscoverySource;
  googlePlaceId: string | null;
  placesDataExpiresAt: string | null;
  problemsFound: WebsiteProblem[];
  recommendedSolution: string;
  recommendedPackageSlug: string;
  customQuoteInr: number | null;
  leadScore: number;
  priority: PriorityLevel;
  status: LeadStatus;
  notes: string;
  lastAuditedAt: string | null;
  lastEmailedAt: string | null;
  createdAt: string;
  latestAudit: WebsiteAuditRecord | null;
}

export interface EmailDraftRecord {
  id: string;
  leadId: string;
  auditId: string | null;
  recipientEmail: string;
  subject: string;
  bodyText: string;
  optOutToken: string;
  detectedProblemsUsed: WebsiteProblem[];
  aiProvider: "gemini" | "openai" | "manual";
  aiModel: string;
  status: EmailDraftStatus;
  reviewedAt: string | null;
  rejectionReason: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface EmailLogRecord {
  id: string;
  leadId: string;
  draftId: string | null;
  recipientEmail: string;
  subject: string;
  gmailMessageId: string | null;
  status: "SENT" | "FAILED" | "BOUNCED";
  sentDayKey: string;
  sentAt: string;
}

export interface SuppressionRecord {
  id: string;
  email: string | null;
  domain: string | null;
  reason: "OPT_OUT_LINK" | "REPLY_STOP" | "BOUNCE" | "MANUAL_BLOCK";
  sourceLeadName: string | null;
  optedOutAt: string;
}

export interface SearchLocationConfig {
  id: string;
  name: string;
  district: string;
  state: string;
  queryRegion: string;
  radiusMeters: number;
  priorityOrder: number;
  isActive: boolean;
  lastSearchedAt: string | null;
}

export interface CategorySearchConfig {
  category: LeadCategory;
  displayName: string;
  searchKeywords: string[];
  needsBookingCheck: boolean;
  needsEcommerceCheck: boolean;
  priorityWeight: number;
  isActive: boolean;
}

export interface PackagePricingConfig {
  id: string;
  slug: string;
  name: string;
  startingPriceInr: number | null;
  quoteManually: boolean;
  tagline: string;
  deliverables: string[];
  targetCategories: LeadCategory[];
  sortOrder: number;
  isActive: boolean;
  tint: { t1: string; t2: string };
}

export interface AppSettingsConfig {
  dailySendLimit: number;
  dailyDiscoveryLimit: number;
  minQualificationScore: number;
  aiProvider: "gemini" | "openai";
  senderName: string;
  senderTitle: string;
  emailSignature: string;
  googleSheetTabName: string;
  autoDraftAfterAudit: boolean;
  n8nScheduleCron: string;
}

export interface DiscoveryRunRecord {
  id: string;
  triggerSource: "MANUAL" | "N8N_SCHEDULE";
  locationLabel: string;
  categoryLabel: string;
  placesFetched: number;
  newLeadsCreated: number;
  duplicatesSkipped: number;
  disqualifiedCount: number;
  status: "COMPLETED" | "RUNNING" | "FAILED";
  startedAt: string;
}
