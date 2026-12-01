"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Plus, CheckSquare, Square, ExternalLink } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Textarea,
} from "@/components/shared/ui-primitives";
import { formatCurrency } from "@/lib/utils";

export default function DayDetailPage() {
  const params = useParams<{ tripId: string; dayId: string }>();
  const { tripId, dayId } = params;
  const { state, updateDay, addItineraryItem, updateItineraryItem, activeActor } = useTrip();

  const day = state.days.find((d) => d.id === dayId);
  const items = state.itineraryItems
    .filter((i) => i.day_id === dayId)
    .sort((a, b) => a.sort_order - b.sort_order);

  const [newCheckItem, setNewCheckItem] = useState("");
  const [newTitle, setNewTitle] = useState("");

  if (!day) {
    return (
      <SurfaceCard className="p-8 text-center">
        <p className="text-sm text-[var(--ink-muted)]">Day not found.</p>
        <Link href={`/trip/${tripId}/itinerary`} className="inline-block mt-3 text-sm underline">
          Back to Itinerary
        </Link>
      </SurfaceCard>
    );
  }

  // Auto-generated carry suggestions based on day's activities
  const suggestedCarry = new Set<string>();
  items.forEach((it) => {
    if (it.category === "Theme parks") {
      suggestedCarry.add("Power bank & cable");
      suggestedCarry.add("Comfortable walking shoes");
      suggestedCarry.add("Compact rain protection");
    }
    if (it.category === "Shopping") {
      suggestedCarry.add("Passport (for tax-free shopping)");
    }
    if (it.what_to_carry) {
      suggestedCarry.add(it.what_to_carry);
    }
  });

  const handleToggleChecklist = (checkId: string) => {
    const updated = day.daily_checklist.map((c) =>
      c.id === checkId
        ? { ...c, completed_by: { ...c.completed_by, [activeActor]: !c.completed_by?.[activeActor] } }
        : c
    );
    updateDay(day.id, { daily_checklist: updated });
  };

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckItem.trim()) return;
    updateDay(day.id, {
      daily_checklist: [
        ...day.daily_checklist,
        { id: `dc-${Date.now()}`, label: newCheckItem.trim(), completed_by: {} },
      ],
    });
    setNewCheckItem("");
  };

  const dayTotalJpy = items.reduce((s, i) => s + (i.estimated_cost ?? 0), 0);

  return (
    <div className="space-y-6">
      <Link
        href={`/trip/${tripId}/itinerary`}
        className="inline-flex items-center gap-1.5 text-xs text-[var(--ink-muted)] hover:text-[var(--ink-black)]"
      >
        <ArrowLeft className="w-3.5 h-3.5" /> Back to full itinerary
      </Link>

      <PageHeader
        eyebrow={`Day ${day.day_number} · ${day.city}`}
        title={day.title}
        subtitle={`Nearest station: ${day.nearest_station || "Not set"} · Estimated spend: ${formatCurrency(dayTotalJpy, "JPY")}/person`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-4">
          <SurfaceCard className="p-5 space-y-3">
            <SectionLabel>Day Metadata</SectionLabel>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <Input
                value={day.title}
                onChange={(e) => updateDay(day.id, { title: e.target.value })}
                placeholder="Daily title"
              />
              <Input
                value={day.city}
                onChange={(e) => updateDay(day.id, { city: e.target.value })}
                placeholder="City"
              />
              <Input
                value={day.nearest_station ?? ""}
                onChange={(e) => updateDay(day.id, { nearest_station: e.target.value })}
                placeholder="Nearest station"
              />
            </div>
            <Textarea
              rows={2}
              value={day.notes ?? ""}
              onChange={(e) => updateDay(day.id, { notes: e.target.value })}
              placeholder="Day notes, weather fallback, or reminders..."
            />
          </SurfaceCard>

          <SurfaceCard className="p-5 space-y-4">
            <SectionLabel>Scheduled Activities ({items.length})</SectionLabel>
            {items.map((item) => (
              <div key={item.id} className="p-4 rounded border border-[var(--border-soft)] bg-[var(--bg-ivory)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium text-sm">{item.title}</div>
                  <div className="flex items-center gap-2 text-xs">
                    <Input
                      type="time"
                      value={item.start_time ?? ""}
                      onChange={(e) => updateItineraryItem(item.id, { start_time: e.target.value })}
                      className="w-28 py-1"
                    />
                    <span>to</span>
                    <Input
                      type="time"
                      value={item.end_time ?? ""}
                      onChange={(e) => updateItineraryItem(item.id, { end_time: e.target.value })}
                      className="w-28 py-1"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <Input
                    value={item.transport_method ?? ""}
                    onChange={(e) => updateItineraryItem(item.id, { transport_method: e.target.value })}
                    placeholder="Transport method (e.g., JR Yamanote Line)"
                  />
                  <Input
                    value={item.reservation_reference ?? ""}
                    onChange={(e) => updateItineraryItem(item.id, { reservation_reference: e.target.value })}
                    placeholder="Reservation reference"
                  />
                </div>
                <Textarea
                  rows={2}
                  value={item.notes ?? ""}
                  onChange={(e) => updateItineraryItem(item.id, { notes: e.target.value })}
                  placeholder="Activity notes, opening hours source, what to wear..."
                />
                {item.osm_url && (
                  <a
                    href={item.osm_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-[var(--indigo-deep)] hover:underline"
                  >
                    Open on OpenStreetMap <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            ))}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newTitle.trim()) return;
                addItineraryItem({
                  day_id: day.id,
                  title: newTitle.trim(),
                  category: "Sightseeing",
                  booking_required: false,
                  booking_status: "not_required",
                  importance: "medium",
                  sort_order: items.length,
                  currency: "JPY",
                  status: "planned",
                });
                setNewTitle("");
              }}
              className="flex gap-2"
            >
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Add another activity to this day..."
              />
              <Button type="submit" variant="vermilion">
                <Plus className="w-4 h-4" /> Add
              </Button>
            </form>
          </SurfaceCard>
        </div>

        {/* Daily Daypack & Preparation Checklist */}
        <div className="space-y-4">
          <SurfaceCard className="p-5 space-y-3">
            <SectionLabel>Daily Daypack Checklist ({activeActor})</SectionLabel>
            <div className="space-y-2">
              {day.daily_checklist.map((c) => {
                const checked = Boolean(c.completed_by?.[activeActor]);
                return (
                  <button
                    key={c.id}
                    onClick={() => handleToggleChecklist(c.id)}
                    className="w-full flex items-center gap-2 text-left text-xs p-2 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] cursor-pointer"
                  >
                    {checked ? (
                      <CheckSquare className="w-4 h-4 text-[var(--moss)] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                    )}
                    <span className={checked ? "line-through text-[var(--ink-muted)]" : ""}>{c.label}</span>
                  </button>
                );
              })}
            </div>
            <form onSubmit={handleAddChecklist} className="flex gap-2 pt-2">
              <Input
                value={newCheckItem}
                onChange={(e) => setNewCheckItem(e.target.value)}
                placeholder="Add carry item..."
              />
              <Button type="submit" size="sm">
                Add
              </Button>
            </form>
          </SurfaceCard>

          {suggestedCarry.size > 0 && (
            <SurfaceCard className="p-5 space-y-2">
              <SectionLabel>Suggested Based on Activities</SectionLabel>
              <p className="text-[11px] text-[var(--ink-muted)]">
                Optional suggestions — click to add to your daypack list:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {Array.from(suggestedCarry).map((s) => (
                  <button
                    key={s}
                    onClick={() =>
                      updateDay(day.id, {
                        daily_checklist: [
                          ...day.daily_checklist,
                          { id: `dc-${Date.now()}-${Math.random()}`, label: s, completed_by: {} },
                        ],
                      })
                    }
                    className="text-xs px-2.5 py-1 rounded border border-[var(--border-soft)] bg-[var(--bg-ivory)] hover:border-[var(--indigo-deep)] cursor-pointer"
                  >
                    + {s}
                  </button>
                ))}
              </div>
            </SurfaceCard>
          )}
        </div>
      </div>
    </div>
  );
}
