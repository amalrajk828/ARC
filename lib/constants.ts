import type {
  LeadCategory,
  LeadStatus,
  PriorityLevel,
  WebsiteProblem,
} from "./types";

export const CATEGORY_LABELS: Record<LeadCategory, string> = {
  RESTAURANTS: "Restaurants",
  HOTELS_RESORTS: "Hotels & Resorts",
  CLINICS_HOSPITALS: "Clinics & Hospitals",
  REAL_ESTATE: "Real Estate",
  EDUCATION: "Education",
  RETAIL: "Retail",
  STARTUPS: "Startups",
  CONSTRUCTION: "Construction",
  TRAVEL_AGENCIES: "Travel Agencies",
  MANUFACTURERS: "Manufacturers",
};

export const ALL_CATEGORIES: LeadCategory[] = [
  "RESTAURANTS",
  "HOTELS_RESORTS",
  "CLINICS_HOSPITALS",
  "REAL_ESTATE",
  "EDUCATION",
  "RETAIL",
  "STARTUPS",
  "CONSTRUCTION",
  "TRAVEL_AGENCIES",
  "MANUFACTURERS",
];

export const PROBLEM_LABELS: Record<WebsiteProblem, string> = {
  MISSING_WEBSITE: "Missing website",
  OUTDATED_DESIGN: "Outdated design",
  POOR_MOBILE: "Poor on mobile",
  SLOW_LOADING: "Slow loading",
  BROKEN_LINKS: "Broken links",
  NO_ENQUIRY_FORM: "No enquiry form",
  NEEDS_BOOKING: "Needs booking",
  NEEDS_ECOMMERCE: "Needs e-commerce",
};

export const ALL_PROBLEMS: WebsiteProblem[] = [
  "MISSING_WEBSITE",
  "OUTDATED_DESIGN",
  "POOR_MOBILE",
  "SLOW_LOADING",
  "BROKEN_LINKS",
  "NO_ENQUIRY_FORM",
  "NEEDS_BOOKING",
  "NEEDS_ECOMMERCE",
];

export const PRIORITY_LABELS: Record<PriorityLevel, string> = {
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  AUDITED: "Audited",
  READY_FOR_EMAIL: "Ready for Email",
  DRAFT_PENDING: "Draft Pending",
  APPROVED: "Approved",
  SENT: "Sent",
  REPLIED: "Replied",
  CONVERTED: "Converted",
  REJECTED: "Rejected",
  OPTED_OUT: "Opted Out",
  DISQUALIFIED: "Disqualified",
};

export const OPT_OUT_FOOTER_TEMPLATE =
  "---\nTo stop receiving website improvement emails from ARC Innovation, reply \"STOP\" or opt out with one click:";

export interface AdditionalServiceItem {
  slug: string;
  title: string;
  priceLabel: string;
  billingLabel: string;
  accentHex: string;
  surfaceTint: string;
  borderTint: string;
}

export const ADDITIONAL_SERVICES: AdditionalServiceItem[] = [
  {
    slug: "seo-optimization",
    title: "SEO Optimization",
    priceLabel: "₹3,000+",
    billingLabel: "Per month",
    accentHex: "#22b8cf",
    surfaceTint:
      "linear-gradient(155deg, rgba(16, 122, 145, 0.28) 0%, rgba(7, 15, 22, 0.92) 100%)",
    borderTint: "rgba(34, 184, 207, 0.42)",
  },
  {
    slug: "geo-services",
    title: "GEO Services",
    priceLabel: "₹3,000+",
    billingLabel: "Per month",
    accentHex: "#ec3b83",
    surfaceTint:
      "linear-gradient(155deg, rgba(196, 30, 98, 0.28) 0%, rgba(16, 7, 14, 0.92) 100%)",
    borderTint: "rgba(236, 59, 131, 0.42)",
  },
  {
    slug: "maintenance",
    title: "Maintenance",
    priceLabel: "₹1,500+",
    billingLabel: "Per month",
    accentHex: "#7c6cff",
    surfaceTint:
      "linear-gradient(155deg, rgba(96, 72, 232, 0.28) 0%, rgba(10, 9, 22, 0.92) 100%)",
    borderTint: "rgba(124, 108, 255, 0.42)",
  },
  {
    slug: "ai-automation",
    title: "AI Automation",
    priceLabel: "Custom",
    billingLabel: "Based on requirements",
    accentHex: "#2be3a0",
    surfaceTint:
      "linear-gradient(155deg, rgba(22, 128, 72, 0.28) 0%, rgba(6, 16, 11, 0.92) 100%)",
    borderTint: "rgba(43, 227, 160, 0.42)",
  },
];

export const PRICING_SCOPE_DISCLAIMER =
  "All prices are indicative starting prices. Domain, hosting, paid integrations, taxes and additional features may be charged separately. Final quotation depends on project scope.";
