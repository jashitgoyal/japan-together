"use client";

import React, { useState } from "react";
import { Train, Plus, Trash2, ExternalLink, Calculator, ArrowRight } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
} from "@/components/shared/ui-primitives";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { formatCurrency } from "@/lib/utils";
import type { TransportLeg } from "@/types/trip";

export default function TransportPage() {
  const { state, addTransportLeg, deleteTransportLeg } = useTrip();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [mode, setMode] = useState<TransportLeg["mode"]>("shinkansen");
  const [lineName, setLineName] = useState("");
  const [fare, setFare] = useState("");
  const [duration, setDuration] = useState("");
  const [notes, setNotes] = useState("");

  const [jrPass7DayPrice, setJrPass7DayPrice] = useState(50000);
  const [jrPass14DayPrice, setJrPass14DayPrice] = useState(80000);

  const railLegsTotal = state.transportLegs
    .filter((l) => l.mode === "shinkansen" || l.mode === "local_train")
    .reduce((sum, l) => sum + (l.fare || 0), 0);

  const breakEvenPct7 = Math.min(100, Math.round((railLegsTotal / Math.max(1, jrPass7DayPrice)) * 100));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from.trim() || !to.trim()) return;
    addTransportLeg({
      mode,
      from_location: from.trim(),
      to_location: to.trim(),
      line_name: lineName.trim() || undefined,
      fare: Number(fare) || 0,
      currency: "JPY",
      duration_mins: Number(duration) || undefined,
      transfers: 0,
      reservation_status: "researching",
      transfer_notes: notes.trim() || undefined,
      verification_status: "user_supplied",
    });
    setFrom("");
    setTo("");
    setLineName("");
    setFare("");
    setDuration("");
    setNotes("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Rail, Metro & Flights"
        title="Transport Planning Centre"
        subtitle="Clear station-to-station route cards, Shinkansen planning, and JR Pass break-even comparison."
      />

      {/* Official Transit Links */}
      <div className="washi-band border border-[var(--border-soft)] rounded-md p-4 flex flex-wrap items-center justify-between gap-3">
        <span className="text-xs font-medium">Official Rail & Transit Planners</span>
        <div className="flex flex-wrap gap-2">
          {[
            { label: "SmartEX", url: "https://smart-ex.jp/en/index.php" },
            { label: "JR Pass Prices", url: "https://japanrailpass.net/en/purchase/price/" },
            { label: "Jorudan Transit", url: "https://world.jorudan.co.jp/mln/en/" },
            { label: "JR-WEST", url: "https://www.westjr.co.jp/global/en/ticket/overview/" },
          ].map((l) => (
            <a
              key={l.url}
              href={l.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] text-xs font-medium hover:border-[var(--indigo-deep)]"
            >
              {l.label} <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      </div>

      {/* JR Pass Comparison Calculator */}
      <SurfaceCard className="p-5 space-y-4">
        <div className="flex items-center justify-between">
          <SectionLabel>JR Pass vs Individual Tickets Break-Even</SectionLabel>
          <Calculator className="w-4 h-4 text-[var(--indigo-deep)]" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tnum">
          <div className="p-3.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)]">
            <div className="text-xs text-[var(--ink-muted)]">Saved Rail Legs Total</div>
            <div className="font-serif text-3xl mt-1">{formatCurrency(railLegsTotal, "JPY")}</div>
            <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border-soft)] overflow-hidden">
              <div className="h-full bg-[var(--indigo-deep)]" style={{ width: `${breakEvenPct7}%` }} />
            </div>
            <div className="text-[11px] text-[var(--ink-muted)] mt-1">
              {breakEvenPct7}% of 7-Day Pass cost
            </div>
          </div>
          <div className="p-3.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)]">
            <label className="block text-xs text-[var(--ink-muted)] mb-1">7-Day Ordinary JR Pass (JPY)</label>
            <Input
              type="number"
              value={jrPass7DayPrice}
              onChange={(e) => setJrPass7DayPrice(Number(e.target.value) || 0)}
            />
            <div className="text-xs mt-1.5">
              Net:{" "}
              <strong className={railLegsTotal >= jrPass7DayPrice ? "text-[var(--moss)]" : "text-[var(--vermilion)]"}>
                {formatCurrency(railLegsTotal - jrPass7DayPrice, "JPY")}
              </strong>
            </div>
          </div>
          <div className="p-3.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)]">
            <label className="block text-xs text-[var(--ink-muted)] mb-1">14-Day Ordinary JR Pass (JPY)</label>
            <Input
              type="number"
              value={jrPass14DayPrice}
              onChange={(e) => setJrPass14DayPrice(Number(e.target.value) || 0)}
            />
            <div className="text-xs mt-1.5">
              Net:{" "}
              <strong className={railLegsTotal >= jrPass14DayPrice ? "text-[var(--moss)]" : "text-[var(--vermilion)]"}>
                {formatCurrency(railLegsTotal - jrPass14DayPrice, "JPY")}
              </strong>
            </div>
          </div>
        </div>
      </SurfaceCard>

      {/* Add Transport Leg */}
      <SurfaceCard className="p-5">
        <SectionLabel className="mb-3">Save a Train / Metro / Flight Leg</SectionLabel>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <Select value={mode} onChange={(e) => setMode(e.target.value as TransportLeg["mode"])}>
            <option value="shinkansen">Shinkansen</option>
            <option value="local_train">Local / Express Train</option>
            <option value="metro">Metro</option>
            <option value="bus">Highway / Local Bus</option>
            <option value="airport_transfer">Airport Transfer</option>
            <option value="flight">International Flight</option>
          </Select>
          <Input required placeholder="From (station/city)" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Input required placeholder="To (station/city)" value={to} onChange={(e) => setTo(e.target.value)} />
          <Input placeholder="Line / Train name" value={lineName} onChange={(e) => setLineName(e.target.value)} />
          <Input type="number" placeholder="Est. Fare (JPY)" value={fare} onChange={(e) => setFare(e.target.value)} />
          <div className="flex gap-2">
            <Input type="number" placeholder="Mins" value={duration} onChange={(e) => setDuration(e.target.value)} />
            <Button type="submit" variant="vermilion">
              <Plus className="w-4 h-4" />
            </Button>
          </div>
          <Input
            className="sm:col-span-2 lg:col-span-6"
            placeholder="Transfer notes, seat side, or platform notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </form>
      </SurfaceCard>

      {/* Japanese Transit Route Cards */}
      <div className="space-y-3">
        {state.transportLegs.map((leg) => (
          <SurfaceCard key={leg.id} className="p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex-1 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Train className="w-4 h-4 text-[var(--indigo-deep)]" />
                  <span className="text-[11px] font-medium uppercase px-2 py-0.5 rounded bg-[var(--indigo-deep)] text-white">
                    {leg.mode.replace("_", " ")}
                  </span>
                  <span className="text-xs font-medium text-[var(--ink-muted)]">
                    {leg.line_name || "Line TBD"}
                  </span>
                  <VerificationBadge status={leg.verification_status} />
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <div>
                    <div className="font-serif text-xl">{leg.from_location}</div>
                    {leg.departure_station && (
                      <div className="text-[11px] text-[var(--ink-muted)]">{leg.departure_station}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)] px-2 tnum">
                    <div className="h-px w-8 bg-[var(--border-soft)]" />
                    <span>{leg.duration_mins ? `~${leg.duration_mins}m` : "Route"}</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[var(--vermilion)]" />
                  </div>
                  <div>
                    <div className="font-serif text-xl">{leg.to_location}</div>
                    {leg.arrival_station && (
                      <div className="text-[11px] text-[var(--ink-muted)]">{leg.arrival_station}</div>
                    )}
                  </div>
                </div>

                {leg.transfer_notes && (
                  <p className="text-xs text-[var(--ink-muted)] bg-[var(--bg-ivory)] p-2.5 rounded border border-[var(--border-soft)]">
                    {leg.transfer_notes}
                  </p>
                )}
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 tnum">
                <div className="font-serif text-xl">
                  {leg.fare ? formatCurrency(leg.fare, leg.currency) : "Fare TBD"}
                </div>
                <div className="flex items-center gap-2">
                  {leg.booking_url && (
                    <a
                      href={leg.booking_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[var(--indigo-deep)] hover:underline inline-flex items-center gap-1"
                    >
                      Book <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                  <button
                    onClick={() => deleteTransportLeg(leg.id)}
                    aria-label="Delete leg"
                    className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}
