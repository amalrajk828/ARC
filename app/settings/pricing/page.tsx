"use client";

import React, { useState } from "react";
import { Check, RotateCcw, Save, Sparkles } from "lucide-react";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionHeading from "@/components/ui/SectionHeading";
import { CATEGORY_LABELS } from "@/lib/constants";
import { formatInr } from "@/lib/format";

const TIER_DOT_COLORS = [
  "#38a6ff",
  "#ffc233",
  "#2be3a0",
  "#ff3d81",
  "#38a6ff",
  "#2be3a0",
  "#ffc233",
];

export default function PricingSettingsPage() {
  const { packages, settings, updatePackage, updateSettings, resetDemoData } =
    useSampleData();
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  return (
    <div className="space-y-8">
      <SectionHeading
        eyebrow="Commercial Catalog & Guardrails"
        title="Pricing & Outreach Settings"
        description="Maintain ARC Innovation starting prices used for package recommendations, email previews, daily sending limits, and signature formatting."
        actions={
          <Button
            variant="secondary"
            onClick={() => {
              resetDemoData();
              setSavedNotice("Sample dataset and default prices restored.");
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Demo Data
          </Button>
        }
      />

      {savedNotice && (
        <div className="border border-[rgba(43,227,160,0.4)] bg-[#071b29] px-4 py-3 text-[13px] text-[#2be3a0] flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Check className="w-4 h-4" /> {savedNotice}
          </span>
          <button
            type="button"
            onClick={() => setSavedNotice(null)}
            className="font-tech text-[11px] uppercase tracking-[0.12em] underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      <section>
        <h2 className="font-sign text-[28px] font-bold text-[#f4f1ea] mb-5">
          ARC Innovation Website Packages (Starting Prices)
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {packages.map((pkg, idx) => (
            <div
              key={pkg.slug}
              className="border-t border-[rgba(244,241,234,0.34)] bg-[#071b29]/75 border-x border-b border-x-[rgba(244,241,234,0.14)] border-b-[rgba(244,241,234,0.14)] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-2 font-tech text-[11px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.68)]">
                    <span
                      className="arc-dot"
                      style={{ backgroundColor: TIER_DOT_COLORS[idx % TIER_DOT_COLORS.length] }}
                    />
                    Tier 0{pkg.sortOrder}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updatePackage(pkg.slug, { isActive: !pkg.isActive })
                    }
                    className={`px-2.5 py-0.5 border font-tech text-[10px] uppercase tracking-[0.12em] cursor-pointer ${
                      pkg.isActive
                        ? "border-[rgba(43,227,160,0.45)] text-[#2be3a0]"
                        : "border-[rgba(244,241,234,0.2)] text-[rgba(244,241,234,0.5)]"
                    }`}
                  >
                    {pkg.isActive ? "Active" : "Disabled"}
                  </button>
                </div>

                <h3 className="font-sign text-[28px] font-extrabold text-[#f4f1ea] leading-none">
                  {pkg.name}
                </h3>
                <div className="font-sign text-[34px] font-extrabold text-[#2be3a0] mt-2 leading-none">
                  {formatInr(pkg.startingPriceInr, pkg.quoteManually)}
                </div>

                <p className="mt-3 text-[13.5px] text-[rgba(244,241,234,0.76)] leading-relaxed">
                  {pkg.tagline}
                </p>

                <ul className="mt-4 space-y-1.5 text-[12.5px] text-[rgba(244,241,234,0.86)]">
                  {pkg.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="arc-dot bg-[#38a6ff] mt-2" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 flex flex-wrap gap-1">
                  {pkg.targetCategories.map((cat) => (
                    <span
                      key={cat}
                      className="px-2 py-0.5 bg-[#04121c] border border-[rgba(244,241,234,0.14)] font-tech text-[10px] uppercase tracking-[0.06em] text-[rgba(244,241,234,0.72)]"
                    >
                      {CATEGORY_LABELS[cat]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[rgba(244,241,234,0.12)] flex items-center gap-3">
                {!pkg.quoteManually ? (
                  <>
                    <label className="font-tech text-[10.5px] uppercase tracking-[0.12em] text-[rgba(244,241,234,0.62)] shrink-0">
                      Price ₹
                    </label>
                    <input
                      type="number"
                      value={pkg.startingPriceInr ?? 0}
                      onChange={(e) =>
                        updatePackage(pkg.slug, {
                          startingPriceInr: Number(e.target.value) || 0,
                        })
                      }
                      className="arc-input w-full px-3 py-1.5 font-tech"
                    />
                  </>
                ) : (
                  <div className="font-tech text-[11px] uppercase tracking-[0.08em] text-[#ffc233]">
                    Scoped &amp; quoted manually per project on Lead Details page.
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      <Card variant="white" crimsonRail accentColor="teal">
        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="w-4 h-4 text-[#2be3a0]" />
          <h2 className="font-sign text-[26px] font-bold text-[#f4f1ea]">
            Outreach Guardrails &amp; Signature Settings
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="daily-send-limit"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Daily Sending Limit
            </label>
            <input
              id="daily-send-limit"
              type="number"
              min={1}
              max={200}
              value={settings.dailySendLimit}
              onChange={(e) =>
                updateSettings({ dailySendLimit: Number(e.target.value) || 25 })
              }
              className="arc-input w-full px-3.5 py-2 font-tech"
            />
          </div>

          <div>
            <label
              htmlFor="ai-provider"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Preferred AI Model Style
            </label>
            <select
              id="ai-provider"
              value={settings.aiProvider}
              onChange={(e) =>
                updateSettings({
                  aiProvider: e.target.value as "gemini" | "openai",
                })
              }
              className="arc-select w-full px-3.5 py-2"
            >
              <option value="gemini">Google Gemini (Default)</option>
              <option value="openai">OpenAI</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="sheets-tab"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Export Sheet Label
            </label>
            <input
              id="sheets-tab"
              type="text"
              value={settings.googleSheetTabName}
              onChange={(e) =>
                updateSettings({ googleSheetTabName: e.target.value })
              }
              className="arc-input w-full px-3.5 py-2"
            />
          </div>

          <div>
            <label
              htmlFor="sender-name"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Sender Name
            </label>
            <input
              id="sender-name"
              type="text"
              value={settings.senderName}
              onChange={(e) => updateSettings({ senderName: e.target.value })}
              className="arc-input w-full px-3.5 py-2"
            />
          </div>

          <div>
            <label
              htmlFor="sender-title"
              className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
            >
              Sender Role / Title
            </label>
            <input
              id="sender-title"
              type="text"
              value={settings.senderTitle}
              onChange={(e) => updateSettings({ senderTitle: e.target.value })}
              className="arc-input w-full px-3.5 py-2"
            />
          </div>

          <div className="flex items-end">
            <label className="inline-flex items-center gap-2 text-[13px] text-[#f4f1ea] pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoDraftAfterAudit}
                onChange={(e) =>
                  updateSettings({ autoDraftAfterAudit: e.target.checked })
                }
                className="accent-[#2be3a0]"
              />
              Draft into Pending Queue only (never auto-sends)
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="email-sig"
            className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
          >
            Email Signature
          </label>
          <textarea
            id="email-sig"
            rows={2}
            value={settings.emailSignature}
            onChange={(e) => updateSettings({ emailSignature: e.target.value })}
            className="arc-textarea w-full p-3"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[12.5px] text-[rgba(244,241,234,0.65)]">
            Changes apply immediately across lead recommendations and email drafts in your browser.
          </p>
          <Button
            variant="primary"
            onClick={() => setSavedNotice("Settings updated.")}
          >
            <Save className="w-3.5 h-3.5" /> Save Settings
          </Button>
        </div>
      </Card>
    </div>
  );
}
