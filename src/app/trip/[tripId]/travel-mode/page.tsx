"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  PhoneCall,
  MapPin,
  Ticket,
  CheckCircle2,
  ExternalLink,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import { Button, Select } from "@/components/shared/ui-primitives";
import { formatCurrency } from "@/lib/utils";

export default function TravelModePage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const { state, isOnline, supabaseEnabled, updateItineraryItem } = useTrip();

  const [activeDayId, setActiveDayId] = useState(state.days[0]?.id ?? "day-1");
  const activeDay = state.days.find((d) => d.id === activeDayId) ?? state.days[0];
  const dayItems = state.itineraryItems
    .filter((i) => i.day_id === activeDay?.id)
    .sort((a, b) => a.sort_order - b.sort_order);

  const nextActivity = dayItems.find((i) => i.status === "planned");

  const offlineLabel = !isOnline
    ? "Offline · Cached on this device"
    : supabaseEnabled
    ? "Online · Synced"
    : "Saved on this device";

  return (
    <div className="rounded-lg bg-[#263957] text-white p-5 sm:p-7 space-y-6 max-w-2xl mx-auto">
      {/* High-Contrast Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/15">
        <div>
          <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E9C6CB]">
            <span>DAY {String(activeDay?.day_number ?? 1).padStart(2, "0")} · {(activeDay?.city ?? "TOKYO").toUpperCase()}</span>
            <span>·</span>
            <span>{offlineLabel}</span>
          </div>
          <h1 className="font-serif text-3xl mt-1 text-white">{activeDay?.title}</h1>
        </div>

        <Select
          aria-label="Select travel day"
          value={activeDayId}
          onChange={(e) => setActiveDayId(e.target.value)}
          className="sm:w-48 min-h-[44px] bg-white/10 border-white/20 text-white"
        >
          {state.days.map((d) => (
            <option key={d.id} value={d.id} className="text-[#202321]">
              Day {d.day_number}: {d.city}
            </option>
          ))}
        </Select>
      </div>

      {/* UP NEXT Spotlight */}
      {nextActivity && (
        <section className="p-5 rounded-md bg-white/10 border border-white/20 space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E9C6CB]">
              UP NEXT
            </span>
            <span className="font-serif text-4xl tnum text-white">
              {nextActivity.start_time || "Flexible"}
            </span>
          </div>
          <div>
            <h2 className="font-serif text-2xl leading-tight text-white">{nextActivity.title}</h2>
            {nextActivity.address && (
              <p className="text-xs text-white/75 mt-1">{nextActivity.address}</p>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            {nextActivity.osm_url && (
              <a href={nextActivity.osm_url} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button variant="vermilion" size="lg" className="w-full min-h-[48px]">
                  Directions <ExternalLink className="w-4 h-4" />
                </Button>
              </a>
            )}
            <Button
              size="lg"
              onClick={() => updateItineraryItem(nextActivity.id, { status: "completed" })}
              className="flex-1 min-h-[48px] bg-white text-[#263957] hover:bg-white/90"
            >
              <CheckCircle2 className="w-4 h-4" /> Mark complete
            </Button>
          </div>
        </section>
      )}

      {/* QUICK ACTIONS (44px+ Touch Targets) */}
      <section className="space-y-2">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
          QUICK ACTIONS
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <Link
            href={`/trip/${tripId}/map`}
            className="p-3.5 rounded bg-white/10 border border-white/15 hover:bg-white/15 min-h-[64px] flex flex-col items-center justify-center text-xs font-medium"
          >
            <MapPin className="w-5 h-5 mb-1 text-[#E9C6CB]" /> Atlas
          </Link>
          <Link
            href={`/trip/${tripId}/bookings`}
            className="p-3.5 rounded bg-white/10 border border-white/15 hover:bg-white/15 min-h-[64px] flex flex-col items-center justify-center text-xs font-medium"
          >
            <Ticket className="w-5 h-5 mb-1 text-[#E9C6CB]" /> Tickets
          </Link>
          <Link
            href={`/trip/${tripId}/budget`}
            className="p-3.5 rounded bg-white/10 border border-white/15 hover:bg-white/15 min-h-[64px] flex flex-col items-center justify-center text-xs font-medium"
          >
            <Wallet className="w-5 h-5 mb-1 text-[#E9C6CB]" /> Expenses
          </Link>
          <a
            href="#emergency-safety"
            className="p-3.5 rounded bg-[#D94B35] hover:opacity-95 min-h-[64px] flex flex-col items-center justify-center text-xs font-medium"
          >
            <PhoneCall className="w-5 h-5 mb-1 text-white" /> Emergency
          </a>
        </div>
      </section>

      {/* TODAY'S SCHEDULE */}
      <section className="space-y-2.5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70">
          TODAY&apos;S SCHEDULE
        </div>
        {dayItems.length === 0 ? (
          <p className="text-xs text-white/70 py-3">No activities planned for this day.</p>
        ) : (
          <div className="divide-y divide-white/15 border-t border-b border-white/15">
            {dayItems.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-baseline gap-3">
                    <span className="font-serif text-xl tnum text-[#E9C6CB] shrink-0">
                      {item.start_time || "--:--"}
                    </span>
                    <span
                      className={`font-medium text-sm truncate ${
                        item.status === "completed" ? "line-through text-white/50" : "text-white"
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  {item.estimated_cost ? (
                    <div className="text-xs text-white/65 tnum pl-14">
                      Est. {formatCurrency(item.estimated_cost, item.currency)}
                    </div>
                  ) : null}
                </div>
                <button
                  onClick={() =>
                    updateItineraryItem(item.id, {
                      status: item.status === "completed" ? "planned" : "completed",
                    })
                  }
                  aria-label="Toggle activity complete"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded bg-white/10 hover:bg-white/20 cursor-pointer shrink-0"
                >
                  <CheckCircle2
                    className={`w-5 h-5 ${item.status === "completed" ? "text-[#7B8A69]" : "text-white/60"}`}
                  />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* EMERGENCY & SAFETY */}
      <section id="emergency-safety" className="p-4 rounded-md bg-black/25 border border-white/15 space-y-3">
        <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#E9C6CB]">
          <ShieldAlert className="w-4 h-4 text-[#D94B35]" />
          <span>EMERGENCY & SAFETY</span>
        </div>
        <div className="grid grid-cols-2 gap-3 tnum">
          <a href="tel:110" className="p-3.5 rounded bg-white/10 border border-white/15 block">
            <div className="text-xs text-white/75">Police</div>
            <div className="font-serif text-3xl text-white mt-0.5">110</div>
          </a>
          <a href="tel:119" className="p-3.5 rounded bg-white/10 border border-white/15 block">
            <div className="text-xs text-white/75">Fire & Ambulance</div>
            <div className="font-serif text-3xl text-white mt-0.5">119</div>
          </a>
        </div>
        <div className="text-xs text-white/80">
          <strong>Embassy of India, Tokyo:</strong> 2-2-11 Kudan-Minami, Chiyoda-ku, Tokyo ·{" "}
          <a
            href="https://www.indembassy-tokyo.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline text-[#E9C6CB]"
          >
            Official Website ↗
          </a>
        </div>
      </section>
    </div>
  );
}
