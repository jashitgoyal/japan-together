"use client";

import React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  Calendar,
  Compass,
  Map as MapIcon,
  CheckSquare,
  Square,
  ArrowUpRight,
} from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import { Button, EditorialRule } from "@/components/shared/ui-primitives";
import { calculateDaysAndNights, formatCurrency } from "@/lib/utils";
import { JAPAN_IMAGERY } from "@/lib/imagery";

export default function OverviewPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const { state, updatePreparationTask } = useTrip();

  const { days, nights, daysRemaining } = calculateDaysAndNights(
    state.trip.departure_date,
    state.trip.return_date,
    state.trip.target_duration_days
  );

  const completedPrep = state.preparationTasks.filter((t) => t.is_completed).length;
  const completedDocs = state.documents.filter((d) => d.status === "completed").length;
  const overallPct = Math.round(
    ((completedPrep / Math.max(1, state.preparationTasks.length)) * 0.5 +
      (completedDocs / Math.max(1, state.documents.length)) * 0.5) *
      100
  );

  const plannedTotal = state.budgets.reduce((s, b) => s + b.planned_amount, 0);

  const routeStops = [
    { city: "Mumbai", note: "Origin (BOM)", type: "origin" },
    { city: "Tokyo", note: "6 nights", type: "stay" },
    { city: "Kyoto", note: "3 nights", type: "stay" },
    { city: "Nara", note: "Day trip", type: "excursion" },
    { city: "Osaka", note: "4 nights", type: "stay" },
    { city: "Tokyo", note: "1 night", type: "stay" },
    { city: "Mumbai", note: "Return", type: "origin" },
  ];

  const nextFiveTasks = state.preparationTasks
    .filter((t) => !t.is_completed)
    .slice(0, 5);

  return (
    <div className="space-y-10">
      {/* 1. TWO-COLUMN TRIP COVER */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="space-y-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--vermilion)]">
              JAPAN SPRING JOURNEY
            </p>
            <h1 className="font-serif text-[38px] sm:text-[48px] tracking-tight leading-[1.06] text-[var(--ink-black)]">
              Japan Together
            </h1>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-serif text-xl sm:text-2xl tnum">
                {state.trip.dates_finalised && state.trip.departure_date && state.trip.return_date
                  ? `${state.trip.departure_date} – ${state.trip.return_date}`
                  : "15–30 March 2027"}
              </span>
              <span className="px-2.5 py-0.5 text-xs rounded border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300">
                {state.trip.dates_finalised ? "Confirmed dates" : "Flexible dates"}
              </span>
            </div>
            <p className="text-sm text-[var(--ink-muted)] tnum">
              Approximately {days} days · {nights} nights · {state.travellers.length} travellers · Origin:{" "}
              {state.trip.starting_city} (BOM)
              {daysRemaining !== null && daysRemaining >= 0 ? ` · ${daysRemaining} days away` : ""}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {state.travellers.map((t) => (
              <div
                key={t.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--surface-paper)] text-xs font-medium"
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: t.color_token }} />
                <span>{t.display_name}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link href={`/trip/${tripId}/itinerary`}>
              <Button variant="vermilion" size="lg">
                <Calendar className="w-4 h-4" /> Open itinerary
              </Button>
            </Link>
            <Link href={`/trip/${tripId}/map`}>
              <Button variant="primary" size="lg">
                <MapIcon className="w-4 h-4" /> Explore atlas
              </Button>
            </Link>
            <Link href={`/trip/${tripId}/travel-mode`}>
              <Button variant="outline" size="lg">
                <Compass className="w-4 h-4" /> Travel mode
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative aspect-[4/3] max-h-[420px] w-full rounded-md overflow-hidden border border-[var(--border-soft)] bg-[var(--surface-muted)]">
            <img
              src={JAPAN_IMAGERY.Tokyo.src}
              alt={JAPAN_IMAGERY.Tokyo.alt}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
            <span className="absolute top-3.5 right-3.5 tnum px-2.5 py-1 rounded bg-black/55 backdrop-blur text-white text-xs font-medium">
              {overallPct}% prepared
            </span>
            <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between text-white text-xs">
              <span>Tokyo Skyline · Working Spring Route</span>
              <span className="opacity-80">{JAPAN_IMAGERY.Tokyo.credit}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HORIZONTAL ROUTE COMPOSITION */}
      <section aria-label="Trip route" className="py-5 border-y border-[var(--border-soft)] overflow-x-auto">
        <div className="flex items-center justify-between min-w-[640px] gap-2">
          {routeStops.map((stop, idx) => (
            <React.Fragment key={`${stop.city}-${idx}`}>
              <div className="flex items-center gap-2.5 shrink-0">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    stop.type === "origin"
                      ? "border border-[var(--ink-muted)] bg-transparent"
                      : stop.type === "excursion"
                      ? "bg-[var(--vermilion)]"
                      : "bg-[var(--indigo-deep)]"
                  }`}
                />
                <div>
                  <div className="text-sm font-medium leading-tight">{stop.city}</div>
                  <div className="text-[11px] text-[var(--ink-muted)] tnum">{stop.note}</div>
                </div>
              </div>
              {idx < routeStops.length - 1 && (
                <div className="h-px flex-1 bg-[var(--border-soft)] min-w-[20px]" />
              )}
            </React.Fragment>
          ))}
        </div>
      </section>

      {/* A. TRIP SNAPSHOT (Typographic horizontal strip, not 4 KPI cards) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 py-2 tnum">
        <div className="border-l-2 border-[var(--indigo-deep)] pl-3.5">
          <div className="text-xs text-[var(--ink-muted)]">Cities</div>
          <div className="font-serif text-2xl mt-0.5">{state.trip.cities.length} stops</div>
          <div className="text-xs text-[var(--ink-muted)]">{state.trip.cities.join(" · ")}</div>
        </div>
        <div className="border-l-2 border-[var(--vermilion)] pl-3.5">
          <div className="text-xs text-[var(--ink-muted)]">Duration</div>
          <div className="font-serif text-2xl mt-0.5">{days} days</div>
          <div className="text-xs text-[var(--ink-muted)]">{nights} nights (flexible)</div>
        </div>
        <div className="border-l-2 border-[var(--moss)] pl-3.5">
          <div className="text-xs text-[var(--ink-muted)]">Travellers</div>
          <div className="font-serif text-2xl mt-0.5">{state.travellers.length} friends</div>
          <div className="text-xs text-[var(--ink-muted)]">Shared workspace</div>
        </div>
        <div className="border-l-2 border-[var(--border-soft)] pl-3.5">
          <div className="text-xs text-[var(--ink-muted)]">Target Budget</div>
          <div className="font-serif text-2xl mt-0.5">{formatCurrency(plannedTotal, "INR")}</div>
          <div className="text-xs text-[var(--ink-muted)]">Combined estimate</div>
        </div>
      </section>

      {/* B. WHAT NEEDS ATTENTION (Prioritised 5 tasks) */}
      <section className="space-y-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--vermilion)]">
              Priority Checklist
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl">What Needs Attention Next</h2>
          </div>
          <Link href={`/trip/${tripId}/preparation`} className="text-xs font-medium text-[var(--indigo-deep)] hover:underline">
            View full timeline →
          </Link>
        </div>

        <div className="divide-y divide-[var(--border-soft)] border-t border-b border-[var(--border-soft)]">
          {nextFiveTasks.length === 0 ? (
            <p className="py-4 text-sm text-[var(--ink-muted)]">All current preparation tasks are completed.</p>
          ) : (
            nextFiveTasks.map((task) => {
              const owner =
                state.travellers.find((t) => t.id === task.assigned_traveller_id)?.display_name ??
                "Both travellers";
              return (
                <div key={task.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <button
                    onClick={() => updatePreparationTask(task.id, { is_completed: !task.is_completed })}
                    className="flex items-center gap-3 text-left cursor-pointer"
                  >
                    {task.is_completed ? (
                      <CheckSquare className="w-4 h-4 text-[var(--moss)] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                    )}
                    <span className="text-sm font-medium">{task.title}</span>
                  </button>
                  <div className="flex items-center gap-4 text-xs text-[var(--ink-muted)] pl-7 sm:pl-0 tnum">
                    <span>{owner}</span>
                    <span>{task.phase_group}</span>
                    <Link
                      href={`/trip/${tripId}/preparation`}
                      className="text-[var(--indigo-deep)] hover:underline inline-flex items-center gap-0.5"
                    >
                      Open <ArrowUpRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>

      {/* C. DESTINATION INDEX (Varied image scale: 1 lead + 2 medium + 1 compact) */}
      <section className="space-y-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--vermilion)]">
            Destination Index
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl">Where We Are Going</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Lead Destination: Tokyo */}
          <div className="lg:col-span-6 space-y-2.5">
            <div className="aspect-[16/10] rounded-md overflow-hidden border border-[var(--border-soft)]">
              <img
                src={JAPAN_IMAGERY.Tokyo.src}
                alt={JAPAN_IMAGERY.Tokyo.alt}
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex items-baseline justify-between">
              <h3 className="font-serif text-2xl">Tokyo · 6+1 nights</h3>
              <Link href={`/trip/${tripId}/map`} className="text-xs font-medium text-[var(--indigo-deep)] hover:underline">
                Open in Atlas →
              </Link>
            </div>
            <p className="text-sm text-[var(--ink-muted)]">
              Shibuya, Asakusa, Akihabara gaming & tech, Ginza stationery, and Tokyo DisneySea.
            </p>
          </div>

          {/* Right 6 cols: 2 Medium (Kyoto, Osaka) + 1 Compact (Nara) */}
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="space-y-2">
              <div className="aspect-[4/3] rounded-md overflow-hidden border border-[var(--border-soft)]">
                <img
                  src={JAPAN_IMAGERY.Kyoto.src}
                  alt={JAPAN_IMAGERY.Kyoto.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-baseline justify-between">
                <h3 className="font-serif text-xl">Kyoto · 3 nights</h3>
                <Link href={`/trip/${tripId}/map`} className="text-xs text-[var(--indigo-deep)] hover:underline">
                  Atlas →
                </Link>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Fushimi Inari, Kiyomizu-dera, Nishiki Market, and Arashiyama bamboo groves.
              </p>
            </div>

            <div className="space-y-2">
              <div className="aspect-[4/3] rounded-md overflow-hidden border border-[var(--border-soft)]">
                <img
                  src={JAPAN_IMAGERY.Osaka.src}
                  alt={JAPAN_IMAGERY.Osaka.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex items-baseline justify-between">
                <h3 className="font-serif text-xl">Osaka · 4 nights</h3>
                <Link href={`/trip/${tripId}/map`} className="text-xs text-[var(--indigo-deep)] hover:underline">
                  Atlas →
                </Link>
              </div>
              <p className="text-xs text-[var(--ink-muted)]">
                Dotonbori street food, Universal Studios Japan, Osaka Castle, and Den Den Town.
              </p>
            </div>

            <div className="sm:col-span-2 pt-3 border-t border-[var(--border-soft)] flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-full sm:w-36 aspect-[4/3] rounded overflow-hidden border border-[var(--border-soft)] shrink-0">
                <img
                  src={JAPAN_IMAGERY.Nara.src}
                  alt={JAPAN_IMAGERY.Nara.alt}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-lg">Nara · Day Excursion</h3>
                  <Link href={`/trip/${tripId}/map`} className="text-xs text-[var(--indigo-deep)] hover:underline">
                    Open in Atlas →
                  </Link>
                </div>
                <p className="text-xs text-[var(--ink-muted)]">
                  Easy 45-minute Kintetsu train ride from Kyoto for Todai-ji Great Buddha and Nara Park.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <EditorialRule label="Recent Trip Activity" />

      {/* D. RECENT TRIP ACTIVITY */}
      <section className="divide-y divide-[var(--border-soft)]">
        {state.activityLogs.slice(0, 5).map((log) => (
          <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
            <div>
              <span className="font-medium">{log.actor_name}</span>{" "}
              <span className="text-[var(--ink-muted)]">{log.action.toLowerCase()}</span>{" "}
              <span className="font-medium">{log.entity_title}</span>
            </div>
            <span className="text-[var(--ink-muted)] tnum">
              {new Date(log.created_at).toLocaleDateString()}
            </span>
          </div>
        ))}
      </section>
    </div>
  );
}
