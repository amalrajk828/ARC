"use client";

import React, { useState } from "react";
import { MapPin, Play, Plus, Radar, SlidersHorizontal } from "lucide-react";
import { useSampleData } from "@/components/providers/SampleDataProvider";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SectionHeading from "@/components/ui/SectionHeading";
import SpecTable from "@/components/ui/SpecTable";
import { formatShortDate } from "@/lib/format";
import type { LeadCategory } from "@/lib/types";

export default function SearchSettingsPage() {
  const {
    locations,
    categories,
    settings,
    toggleLocation,
    addLocation,
    toggleCategory,
    updateCategoryKeywords,
    updateSettings,
    simulateDiscoveryRun,
  } = useSampleData();

  const [newName, setNewName] = useState("");
  const [newDistrict, setNewDistrict] = useState("Malappuram");
  const [newState, setNewState] = useState("Kerala");
  const [newRadiusKm, setNewRadiusKm] = useState("15");
  const [runLocationId, setRunLocationId] = useState(locations[0]?.id ?? "");
  const [runCategory, setRunCategory] = useState<LeadCategory>("HOTELS_RESORTS");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addLocation({
      name: newName,
      district: newDistrict,
      state: newState,
      radiusMeters: Math.max(1000, Number(newRadiusKm || 15) * 1000),
    });
    setFeedback(res.message);
    if (res.ok) setNewName("");
  };

  const handleRunDiscovery = async () => {
    const res = await simulateDiscoveryRun(runLocationId, runCategory);
    setFeedback(res.message);
  };

  return (
    <div className="space-y-6">
      <SectionHeading
        eyebrow="Lead Discovery Configuration"
        title="Search & Territory Settings"
        description="Start with Malappuram towns and scale across Kerala districts. Configure categories, keywords, daily caps, and discovery schedule."
        actions={
          <Button variant="primary" onClick={handleRunDiscovery}>
            <Play className="w-3.5 h-3.5" /> Run Discovery Batch
          </Button>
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
            Dismiss
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card variant="slate" crimsonRail accentColor="rose" className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Radar className="w-4 h-4 text-[#ff3d81]" />
            <h2 className="font-sign text-[24px] font-bold text-[#f4f1ea]">
              On-Demand Discovery Target
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div>
              <label
                htmlFor="run-loc"
                className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
              >
                Target Location
              </label>
              <select
                id="run-loc"
                value={runLocationId}
                onChange={(e) => setRunLocationId(e.target.value)}
                className="arc-select w-full px-3 py-2"
              >
                {locations.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name} ({loc.district})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="run-cat"
                className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
              >
                Category
              </label>
              <select
                id="run-cat"
                value={runCategory}
                onChange={(e) => setRunCategory(e.target.value as LeadCategory)}
                className="arc-select w-full px-3 py-2"
              >
                {categories.map((cat) => (
                  <option key={cat.category} value={cat.category}>
                    {cat.displayName}
                  </option>
                ))}
              </select>
            </div>
            <Button variant="secondary" onClick={handleRunDiscovery}>
              <Play className="w-3.5 h-3.5" /> Run Batch Now
            </Button>
          </div>
          <p className="mt-4 text-[12.5px] text-[rgba(244,241,234,0.68)]">
            Data source terms: Places field masks request only business name, address, website, phone, and Place ID; cached Places attributes observe a 30-day refresh window.
          </p>
        </Card>

        <Card variant="white" crimsonRail accentColor="amber">
          <div className="flex items-center gap-2 mb-4">
            <SlidersHorizontal className="w-4 h-4 text-[#ffc233]" />
            <h2 className="font-sign text-[24px] font-bold text-[#f4f1ea]">
              Caps &amp; Schedule
            </h2>
          </div>
          <div className="space-y-3">
            <div>
              <label
                htmlFor="daily-disc-limit"
                className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
              >
                Daily Discovery Limit
              </label>
              <input
                id="daily-disc-limit"
                type="number"
                min={5}
                max={500}
                value={settings.dailyDiscoveryLimit}
                onChange={(e) =>
                  updateSettings({ dailyDiscoveryLimit: Number(e.target.value) || 50 })
                }
                className="arc-input w-full px-3 py-2 font-tech"
              />
            </div>
            <div>
              <label
                htmlFor="min-score"
                className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
              >
                Min Qualification Score
              </label>
              <input
                id="min-score"
                type="number"
                min={10}
                max={90}
                value={settings.minQualificationScore}
                onChange={(e) =>
                  updateSettings({ minQualificationScore: Number(e.target.value) || 30 })
                }
                className="arc-input w-full px-3 py-2 font-tech"
              />
            </div>
            <div>
              <label
                htmlFor="n8n-cron"
                className="block font-tech text-[10.5px] uppercase tracking-[0.14em] text-[rgba(244,241,234,0.62)] mb-1"
              >
                Automation Cron
              </label>
              <input
                id="n8n-cron"
                type="text"
                value={settings.n8nScheduleCron}
                onChange={(e) => updateSettings({ n8nScheduleCron: e.target.value })}
                className="arc-input w-full px-3 py-2 font-tech"
              />
            </div>
          </div>
        </Card>
      </div>

      <Card variant="white">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-4 h-4 text-[#2be3a0]" />
          <h2 className="font-sign text-[24px] font-bold text-[#f4f1ea]">
            Add Configurable Location
          </h2>
        </div>
        <form onSubmit={handleAddLocation} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Town / City (e.g. Valanchery)"
            className="arc-input sm:col-span-2 px-3.5 py-2"
            required
          />
          <input
            type="text"
            value={newDistrict}
            onChange={(e) => setNewDistrict(e.target.value)}
            placeholder="District"
            className="arc-input px-3.5 py-2"
            required
          />
          <input
            type="text"
            value={newState}
            onChange={(e) => setNewState(e.target.value)}
            placeholder="State"
            className="arc-input px-3.5 py-2"
            required
          />
          <div className="flex gap-2">
            <input
              type="number"
              min={2}
              max={50}
              value={newRadiusKm}
              onChange={(e) => setNewRadiusKm(e.target.value)}
              title="Radius in km"
              className="arc-input w-20 px-2.5 py-2 font-tech"
            />
            <Button type="submit" variant="primary" size="sm" className="flex-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </Button>
          </div>
        </form>
      </Card>

      <SpecTable
        caption="Configured Locations (Malappuram Priority First, Then Kerala)"
        headers={["Priority", "Town / City", "District & State", "Radius", "Last Searched", "Status"]}
      >
        {locations.map((loc) => (
          <tr key={loc.id}>
            <td className="font-tech text-[12px]">#{loc.priorityOrder}</td>
            <td className="font-medium text-[#f4f1ea]">{loc.name}</td>
            <td>
              {loc.district}, {loc.state}
            </td>
            <td className="font-tech text-[12.5px] text-[#f4f1ea]">
              {(loc.radiusMeters / 1000).toFixed(0)} km
            </td>
            <td className="font-tech text-[12px]">{formatShortDate(loc.lastSearchedAt)}</td>
            <td>
              <button
                type="button"
                onClick={() => toggleLocation(loc.id)}
                className={`inline-flex items-center gap-2 px-3 py-1 border font-tech text-[11px] uppercase tracking-[0.1em] cursor-pointer ${
                  loc.isActive
                    ? "border-[rgba(43,227,160,0.45)] text-[#2be3a0]"
                    : "border-[rgba(244,241,234,0.2)] text-[rgba(244,241,234,0.55)]"
                }`}
              >
                <span
                  className={`arc-dot ${loc.isActive ? "bg-[#2be3a0]" : "bg-[rgba(244,241,234,0.35)]"}`}
                />
                {loc.isActive ? "Active" : "Paused"}
              </button>
            </td>
          </tr>
        ))}
      </SpecTable>

      <SpecTable
        caption="10 Target Business Categories & Audit Intent Rules"
        headers={["Category", "Search Keywords", "Audit Checks", "Weight", "Status"]}
      >
        {categories.map((cat) => (
          <tr key={cat.category}>
            <td className="font-medium text-[#f4f1ea] whitespace-nowrap">
              {cat.displayName}
            </td>
            <td>
              <input
                type="text"
                value={cat.searchKeywords.join(", ")}
                onChange={(e) =>
                  updateCategoryKeywords(
                    cat.category,
                    e.target.value
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  )
                }
                aria-label={`Keywords for ${cat.displayName}`}
                className="arc-input w-full min-w-[240px] px-2.5 py-1.5 text-[12.5px]"
              />
            </td>
            <td className="text-[12.5px] whitespace-nowrap">
              {cat.needsBookingCheck
                ? "Checks booking system"
                : cat.needsEcommerceCheck
                ? "Checks e-commerce cart"
                : "Standard web & form checks"}
            </td>
            <td className="font-tech text-[12.5px] text-[#38a6ff]">
              {cat.priorityWeight}/10
            </td>
            <td>
              <button
                type="button"
                onClick={() => toggleCategory(cat.category)}
                className={`inline-flex items-center gap-2 px-3 py-1 border font-tech text-[11px] uppercase tracking-[0.1em] cursor-pointer ${
                  cat.isActive
                    ? "border-[rgba(43,227,160,0.45)] text-[#2be3a0]"
                    : "border-[rgba(244,241,234,0.2)] text-[rgba(244,241,234,0.55)]"
                }`}
              >
                <span
                  className={`arc-dot ${cat.isActive ? "bg-[#2be3a0]" : "bg-[rgba(244,241,234,0.35)]"}`}
                />
                {cat.isActive ? "Active" : "Paused"}
              </button>
            </td>
          </tr>
        ))}
      </SpecTable>
    </div>
  );
}
