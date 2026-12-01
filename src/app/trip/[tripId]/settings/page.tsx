"use client";

import React, { useState } from "react";
import { Download, Printer, RotateCcw, UserPlus, Check } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
} from "@/components/shared/ui-primitives";

type SettingsSection =
  | "profile"
  | "dates"
  | "travellers"
  | "collaboration"
  | "exports"
  | "appearance";

export default function SettingsPage() {
  const { state, supabaseEnabled, theme, toggleTheme, updateTrip, updateTraveller, resetWorkspace } = useTrip();
  const [activeSection, setActiveSection] = useState<SettingsSection>("profile");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteToken, setInviteToken] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `japan-together-${state.trip.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportBudgetCsv = () => {
    const headers = ["Date", "Description", "Category", "City", "Amount", "Currency", "Split"];
    const rows = state.expenses.map((e) => [
      e.expense_date,
      `"${e.description.replace(/"/g, '""')}"`,
      e.category,
      e.city || "",
      e.amount,
      e.currency,
      e.split_type,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `japan-together-budget.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sections: { id: SettingsSection; label: string }[] = [
    { id: "profile", label: "Trip profile" },
    { id: "dates", label: "Dates & route" },
    { id: "travellers", label: "Travellers" },
    { id: "collaboration", label: "Collaboration" },
    { id: "exports", label: "Data & exports" },
    { id: "appearance", label: "Appearance" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Configuration"
        title="Settings & Trip Setup"
        subtitle="Manage trip profile, flexible or finalised dates, traveller details, collaboration, and exports."
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left-Side Settings Navigation */}
        <nav className="lg:col-span-3 flex flex-wrap lg:flex-col gap-1 border-b lg:border-b-0 pb-3 lg:pb-0 border-[var(--border-soft)]">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`text-left px-3 py-2 rounded text-sm cursor-pointer transition-colors ${
                activeSection === s.id
                  ? "bg-[var(--indigo-deep)] text-white font-medium"
                  : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </nav>

        {/* Right-Side Content Area */}
        <div className="lg:col-span-9 space-y-6">
          {activeSection === "profile" && (
            <SurfaceCard className="p-6 space-y-4">
              <SectionLabel>Trip Profile</SectionLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Trip Name</label>
                  <Input value={state.trip.title} onChange={(e) => updateTrip({ title: e.target.value })} />
                </div>
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Departure City</label>
                  <Input
                    value={state.trip.starting_city}
                    onChange={(e) => updateTrip({ starting_city: e.target.value })}
                  />
                </div>
              </div>
            </SurfaceCard>
          )}

          {activeSection === "dates" && (
            <SurfaceCard className="p-6 space-y-4">
              <SectionLabel>Dates & Route</SectionLabel>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Flexible Date Window</label>
                  <Input
                    value={state.trip.flexible_date_range}
                    onChange={(e) => updateTrip({ flexible_date_range: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Exact Departure Date</label>
                  <Input
                    type="date"
                    value={state.trip.departure_date ?? ""}
                    onChange={(e) => updateTrip({ departure_date: e.target.value || null })}
                  />
                </div>
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Exact Return Date</label>
                  <Input
                    type="date"
                    value={state.trip.return_date ?? ""}
                    onChange={(e) => updateTrip({ return_date: e.target.value || null })}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs font-medium cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={state.trip.dates_finalised}
                  onChange={(e) => {
                    updateTrip({ dates_finalised: e.target.checked });
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2000);
                  }}
                />
                Mark travel dates as finalised
              </label>
              {savedNotice && (
                <p className="text-xs text-[var(--moss)] inline-flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Saved
                </p>
              )}
            </SurfaceCard>
          )}

          {activeSection === "travellers" && (
            <SurfaceCard className="p-6 space-y-4">
              <SectionLabel>Traveller Profiles</SectionLabel>
              <div className="space-y-3">
                {state.travellers.map((t) => (
                  <div key={t.id} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Input
                      value={t.display_name}
                      onChange={(e) => updateTraveller(t.id, { display_name: e.target.value })}
                      placeholder="Traveller display name"
                    />
                    <Input
                      type="date"
                      value={t.passport_expiry ?? ""}
                      onChange={(e) => updateTraveller(t.id, { passport_expiry: e.target.value })}
                      title="Passport expiry date"
                    />
                  </div>
                ))}
              </div>
            </SurfaceCard>
          )}

          {activeSection === "collaboration" && (
            <SurfaceCard className="p-6 space-y-4">
              <SectionLabel>Collaboration & Cloud Sync</SectionLabel>
              <div className="p-3.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] text-xs">
                <strong>Sync Status:</strong>{" "}
                {supabaseEnabled
                  ? "Supabase cloud workspace connected."
                  : "Saved on this device only. Add Supabase credentials in .env.local to invite a collaborator and sync across devices."}
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inviteEmail.trim()) return;
                  setInviteToken(`jt-invite-${Math.random().toString(36).slice(2, 10)}`);
                }}
                className="flex gap-2"
              >
                <Input
                  type="email"
                  required
                  placeholder="friend@example.com"
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                />
                <Button type="submit" variant="primary">
                  <UserPlus className="w-4 h-4" /> Generate Invite
                </Button>
              </form>
              {inviteToken && (
                <div className="p-2.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] text-xs">
                  Invite token: <code className="font-mono font-medium">{inviteToken}</code>
                </div>
              )}
            </SurfaceCard>
          )}

          {activeSection === "exports" && (
            <SurfaceCard className="p-6 space-y-5">
              <SectionLabel>Export & Backup</SectionLabel>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="outline" onClick={() => window.print()}>
                  <Printer className="w-4 h-4" /> Print / Save as PDF
                </Button>
                <Button variant="outline" onClick={handleExportBudgetCsv}>
                  <Download className="w-4 h-4" /> Export Budget (CSV)
                </Button>
                <Button variant="outline" onClick={handleExportJson}>
                  <Download className="w-4 h-4" /> Export Full Trip (JSON)
                </Button>
              </div>
              <div className="pt-4 border-t border-[var(--border-soft)]">
                <SectionLabel className="text-[var(--vermilion)] mb-2">Danger Zone</SectionLabel>
                <Button
                  variant="outline"
                  className="text-[var(--vermilion)] border-[var(--vermilion)]/40"
                  onClick={() => {
                    if (confirm("Reset local workspace to initial March 2027 research template?")) {
                      resetWorkspace();
                    }
                  }}
                >
                  <RotateCcw className="w-4 h-4" /> Reset Local Workspace
                </Button>
              </div>
            </SurfaceCard>
          )}

          {activeSection === "appearance" && (
            <SurfaceCard className="p-6 space-y-4">
              <SectionLabel>Appearance</SectionLabel>
              <div className="flex items-center justify-between text-sm">
                <span>Current theme: <strong className="capitalize">{theme}</strong></span>
                <Button variant="outline" onClick={toggleTheme}>
                  Switch to {theme === "light" ? "Dark" : "Light"} Theme
                </Button>
              </div>
            </SurfaceCard>
          )}
        </div>
      </div>
    </div>
  );
}
