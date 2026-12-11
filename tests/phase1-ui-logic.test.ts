import { describe, expect, it } from "vitest";
import {
  isProtectedDeskRoute,
  resolveSafeRedirect,
  verifyDeskCredentials,
} from "@/lib/auth";
import {
  ADDITIONAL_SERVICES,
  ALL_CATEGORIES,
  OPT_OUT_FOOTER_TEMPLATE,
  PRICING_SCOPE_DISCLAIMER,
} from "@/lib/constants";
import { formatInr, formatRelativeDaysLeft } from "@/lib/format";
import {
  composeGroundedDraftBody,
  INITIAL_APP_SETTINGS,
  INITIAL_CATEGORY_CONFIGS,
  INITIAL_LEADS,
  INITIAL_PRICING_PACKAGES,
  INITIAL_SEARCH_LOCATIONS,
} from "@/lib/sample-data";

describe("Phase 1 — Constants, Pricing, Locations & Grounded Drafts", () => {
  it("configures all 10 required business categories", () => {
    expect(ALL_CATEGORIES).toHaveLength(10);
    const configured = INITIAL_CATEGORY_CONFIGS.map((c) => c.category);
    expect(configured).toEqual(ALL_CATEGORIES);
  });

  it("matches exact ARC Innovation starting prices and manual quote tier", () => {
    const bySlug = Object.fromEntries(
      INITIAL_PRICING_PACKAGES.map((p) => [p.slug, p])
    );
    expect(bySlug["landing-page"].startingPriceInr).toBe(5000);
    expect(bySlug["portfolio"].startingPriceInr).toBe(7000);
    expect(bySlug["business"].startingPriceInr).toBe(14999);
    expect(bySlug["professional"].startingPriceInr).toBe(24999);
    expect(bySlug["premium"].startingPriceInr).toBe(39999);
    expect(bySlug["ecommerce"].startingPriceInr).toBe(49999);
    expect(bySlug["custom-quote"].quoteManually).toBe(true);
    expect(bySlug["custom-quote"].startingPriceInr).toBeNull();
    expect(formatInr(14999)).toBe("₹14,999");
    expect(formatInr(null, true)).toBe("Quote manually");
  });

  it("includes ARC additional services and scope pricing disclaimer", () => {
    expect(ADDITIONAL_SERVICES).toHaveLength(4);
    expect(ADDITIONAL_SERVICES.map((s) => [s.title, s.priceLabel, s.billingLabel])).toEqual([
      ["SEO Optimization", "₹3,000+", "Per month"],
      ["GEO Services", "₹3,000+", "Per month"],
      ["Maintenance", "₹1,500+", "Per month"],
      ["AI Automation", "Custom", "Based on requirements"],
    ]);
    expect(PRICING_SCOPE_DISCLAIMER).toContain("All prices are indicative starting prices.");
  });

  it("prioritizes Malappuram towns before broader Kerala districts", () => {
    const firstFive = INITIAL_SEARCH_LOCATIONS.slice(0, 5);
    expect(firstFive.every((l) => l.district === "Malappuram")).toBe(true);
    expect(
      INITIAL_SEARCH_LOCATIONS.some((l) => l.district === "Kozhikode")
    ).toBe(true);
    expect(
      INITIAL_SEARCH_LOCATIONS.some((l) => l.district === "Ernakulam")
    ).toBe(true);
  });

  it("composes personalized drafts citing only detected problems and an opt-out line", () => {
    const lead = INITIAL_LEADS[1]; // Care Dental: NO_ENQUIRY_FORM, NEEDS_BOOKING, BROKEN_LINKS
    const pkg = INITIAL_PRICING_PACKAGES[3];
    const draft = composeGroundedDraftBody(
      lead,
      pkg,
      INITIAL_APP_SETTINGS,
      "tok-test-123"
    );

    expect(draft.bodyText).toContain("broken internal link");
    expect(draft.bodyText).toContain("online enquiry form");
    expect(draft.bodyText).toContain("online booking / appointment");
    expect(draft.bodyText).not.toContain("e-commerce");
    expect(draft.bodyText).toContain(OPT_OUT_FOOTER_TEMPLATE);
    expect(draft.bodyText).toContain("/opt-out/tok-test-123");
  });

  it("includes both qualified leads and a disqualified sample lead", () => {
    const disqualified = INITIAL_LEADS.filter((l) => l.status === "DISQUALIFIED");
    expect(disqualified).toHaveLength(1);
    expect(disqualified[0].problemsFound).toHaveLength(0);
    expect(formatRelativeDaysLeft(null)).toBe("No cache");
  });

  it("protects private workspace routes while keeping public landing, login, and opt-out open", () => {
    expect(isProtectedDeskRoute("/leads")).toBe(true);
    expect(isProtectedDeskRoute("/leads/lead-123")).toBe(true);
    expect(isProtectedDeskRoute("/queue")).toBe(true);
    expect(isProtectedDeskRoute("/settings/search")).toBe(true);
    expect(isProtectedDeskRoute("/settings/pricing")).toBe(true);
    expect(isProtectedDeskRoute("/")).toBe(false);
    expect(isProtectedDeskRoute("/login")).toBe(false);
    expect(isProtectedDeskRoute("/opt-out/tok-123")).toBe(false);

    expect(resolveSafeRedirect("/queue")).toBe("/queue");
    expect(resolveSafeRedirect("/leads?priority=HIGH")).toBe("/leads?priority=HIGH");
    expect(resolveSafeRedirect("https://evil.example")).toBe("/leads");
    expect(resolveSafeRedirect("//evil.example")).toBe("/leads");
    expect(resolveSafeRedirect("/login")).toBe("/leads");

    expect(verifyDeskCredentials("amalrajk828@gmail.com", "amal9896raj")).toBe(true);
    expect(verifyDeskCredentials("  AMALRAJK828@GMAIL.COM ", "amal9896raj")).toBe(true);
    expect(verifyDeskCredentials("amalrajk828@gmail.com", "wrong-pass")).toBe(false);
    expect(verifyDeskCredentials("other@example.com", "amal9896raj")).toBe(false);
    expect(verifyDeskCredentials("admin@arcinnovation.in", "ArcDesk@2026")).toBe(false);
  });
});
