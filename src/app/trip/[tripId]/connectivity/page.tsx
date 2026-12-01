"use client";

import React, { useState } from "react";
import { Smartphone, Plus, ExternalLink, CheckCircle2 } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
} from "@/components/shared/ui-primitives";
import { formatCurrency } from "@/lib/utils";
import type { AppInstallationItem } from "@/types/trip";

export default function ConnectivityPage() {
  const {
    state,
    updateTraveller,
    addConnectivityPlan,
    updateConnectivityPlan,
    updateAppProgress,
    addAppItem,
  } = useTrip();

  const [provider, setProvider] = useState("");
  const [dataAmt, setDataAmt] = useState("");
  const [priceInr, setPriceInr] = useState("");
  const [appName, setAppName] = useState("");
  const [appPurpose, setAppPurpose] = useState("");

  const handleAddPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!provider.trim()) return;
    addConnectivityPlan({
      provider: provider.trim(),
      data_allowance: dataAmt.trim() || "10 GB",
      validity_days: 15,
      price_inr: Number(priceInr) || undefined,
      hotspot_supported: true,
      is_selected: false,
      last_verified_date: new Date().toISOString().slice(0, 10),
    });
    setProvider("");
    setDataAmt("");
    setPriceInr("");
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="eSIM & Mobile Readiness"
        title="Connectivity & Japan Apps"
        subtitle="Check device unlock status, compare eSIM research entries, and track app setup for both travellers."
      />

      {/* Section 1: Traveller Devices Side by Side */}
      <section className="space-y-3">
        <SectionLabel>1. Traveller Devices</SectionLabel>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {state.travellers.map((t) => (
            <div key={t.id} className="p-5 rounded-md washi-band border border-[var(--border-soft)] space-y-3">
              <div className="flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-[var(--indigo-deep)]" />
                <h2 className="font-serif text-xl">{t.display_name}</h2>
              </div>
              <Input
                placeholder="Phone model (e.g., iPhone 15 / Pixel 8)"
                value={t.phone_model ?? ""}
                onChange={(e) => updateTraveller(t.id, { phone_model: e.target.value })}
              />
              <div className="flex flex-wrap gap-4 text-xs">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(t.esim_supported)}
                    onChange={(e) => updateTraveller(t.id, { esim_supported: e.target.checked })}
                  />
                  eSIM compatible
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(t.carrier_unlocked)}
                    onChange={(e) => updateTraveller(t.id, { carrier_unlocked: e.target.checked })}
                  />
                  Carrier unlocked
                </label>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 2: eSIM Comparison Table */}
      <section className="space-y-3">
        <SectionLabel>2. eSIM Comparison (Research Entries — Verify Current Pricing Before Purchase)</SectionLabel>
        <div className="overflow-x-auto border-t border-b border-[var(--border-soft)]">
          <table className="w-full text-xs text-left border-collapse tnum">
            <thead>
              <tr className="border-b border-[var(--border-soft)] text-[var(--ink-muted)]">
                <th className="py-2.5 pr-4">Provider</th>
                <th className="py-2.5 pr-4">Data</th>
                <th className="py-2.5 pr-4">Validity</th>
                <th className="py-2.5 pr-4">Network</th>
                <th className="py-2.5 pr-4">Est. Price</th>
                <th className="py-2.5 pr-4">Verified</th>
                <th className="py-2.5 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-soft)]">
              {state.connectivityPlans.map((plan) => (
                <tr key={plan.id} className={plan.is_selected ? "bg-[var(--moss)]/10" : ""}>
                  <td className="py-3 pr-4 font-medium">
                    {plan.provider}
                    {plan.purchase_url && (
                      <a
                        href={plan.purchase_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-1.5 text-[var(--indigo-deep)] inline-flex items-center"
                      >
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </td>
                  <td className="py-3 pr-4">{plan.data_allowance}</td>
                  <td className="py-3 pr-4">{plan.validity_days} days</td>
                  <td className="py-3 pr-4 text-[var(--ink-muted)]">{plan.network_carrier || "TBD"}</td>
                  <td className="py-3 pr-4">{plan.price_inr ? formatCurrency(plan.price_inr, "INR") : "TBD"}</td>
                  <td className="py-3 pr-4 text-[var(--ink-muted)]">{plan.last_verified_date || "Unverified"}</td>
                  <td className="py-3 text-right">
                    <Button
                      size="sm"
                      variant={plan.is_selected ? "primary" : "outline"}
                      onClick={() => updateConnectivityPlan(plan.id, { is_selected: !plan.is_selected })}
                    >
                      {plan.is_selected ? "Selected" : "Select"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <form onSubmit={handleAddPlan} className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-2">
          <Input required placeholder="Provider name" value={provider} onChange={(e) => setProvider(e.target.value)} />
          <Input placeholder="Data (e.g., 20 GB)" value={dataAmt} onChange={(e) => setDataAmt(e.target.value)} />
          <Input type="number" placeholder="Price (INR)" value={priceInr} onChange={(e) => setPriceInr(e.target.value)} />
          <Button type="submit" variant="vermilion">
            <Plus className="w-4 h-4" /> Add eSIM Option
          </Button>
        </form>
      </section>

      {/* Section 3: Japan Apps Library */}
      <section className="space-y-3">
        <SectionLabel>3. Japan Apps Installation Tracker</SectionLabel>
        <div className="divide-y divide-[var(--border-soft)] border-t border-b border-[var(--border-soft)]">
          {state.apps.map((app) => (
            <div key={app.id} className="py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm">{app.app_name}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--surface-muted)]">{app.category}</span>
                  {app.is_essential && (
                    <span className="text-[10px] uppercase font-semibold text-[var(--vermilion)]">Essential</span>
                  )}
                </div>
                <p className="text-xs text-[var(--ink-muted)] mt-0.5">{app.purpose}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                {state.travellers.map((t) => (
                  <div key={t.id} className="flex items-center gap-1.5 text-xs">
                    <span className="text-[var(--ink-muted)] font-medium">{t.display_name}:</span>
                    <Select
                      aria-label={`${app.app_name} status for ${t.display_name}`}
                      value={app.traveller_progress[t.id] ?? "not_installed"}
                      onChange={(e) =>
                        updateAppProgress(
                          app.id,
                          t.id,
                          e.target.value as AppInstallationItem["traveller_progress"][string]
                        )
                      }
                      className="w-36 py-1 text-xs min-h-[32px]"
                    >
                      <option value="not_installed">Not installed</option>
                      <option value="installed">Installed</option>
                      <option value="account_created">Account created</option>
                      <option value="setup_completed">Setup completed</option>
                      <option value="tested">Tested</option>
                      <option value="not_needed">Not needed</option>
                    </Select>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!appName.trim()) return;
            addAppItem({
              app_name: appName.trim(),
              category: "Utilities",
              purpose: appPurpose.trim() || "Travel utility",
              is_essential: false,
              account_setup_required: false,
              traveller_progress: {},
            });
            setAppName("");
            setAppPurpose("");
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2"
        >
          <Input required placeholder="Custom app name" value={appName} onChange={(e) => setAppName(e.target.value)} />
          <Input placeholder="Purpose" value={appPurpose} onChange={(e) => setAppPurpose(e.target.value)} />
          <Button type="submit" variant="outline">
            <CheckCircle2 className="w-4 h-4" /> Add App
          </Button>
        </form>
      </section>
    </div>
  );
}
