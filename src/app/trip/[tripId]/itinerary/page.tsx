"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Calendar,
  List,
  Clock,
  GripVertical,
  Plus,
  AlertTriangle,
  ExternalLink,
  Trash2,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  MapPin,
  X,
  Train,
} from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
  Textarea,
} from "@/components/shared/ui-primitives";
import { VerificationBadge } from "@/components/shared/verification-badge";
import { detectItineraryConflicts, formatCurrency } from "@/lib/utils";
import { getCityImage } from "@/lib/imagery";
import type { ItineraryItem, ItineraryVersion } from "@/types/trip";

function SortableTimelineRow({
  item,
  index,
  total,
  onMoveUp,
  onMoveDown,
  onSelect,
  onToggleComplete,
}: {
  item: ItineraryItem;
  index: number;
  total: number;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onSelect: (item: ItineraryItem) => void;
  onToggleComplete: (item: ItineraryItem) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="group">
      {/* Travel segment connector between activities */}
      {item.transport_method && (
        <div className="flex items-center gap-3 py-2 pl-[72px] text-xs text-[var(--ink-muted)]">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[var(--surface-washi)] border border-[var(--border-soft)]">
            <Train className="w-3.5 h-3.5 text-[var(--indigo-deep)]" />
            <span className="font-medium text-[var(--ink-black)]">{item.transport_method}</span>
            {item.travel_duration_mins && (
              <span className="tnum">· ~{item.travel_duration_mins} min (Est.)</span>
            )}
          </div>
        </div>
      )}

      {/* Editorial Timeline Row (No generic card box) */}
      <div className="flex items-start gap-3 py-4 border-b border-[var(--border-soft)] hover:bg-[var(--surface-washi)]/50 px-2 rounded transition-colors">
        <div className="w-[68px] shrink-0 pt-0.5 text-right pr-2 tnum">
          <div className="font-mono text-sm font-medium text-[var(--ink-black)]">
            {item.start_time || "--:--"}
          </div>
          {item.end_time && (
            <div className="font-mono text-[11px] text-[var(--ink-muted)]">{item.end_time}</div>
          )}
        </div>

        <button
          onClick={() => onToggleComplete(item)}
          aria-label="Toggle completed"
          className="mt-1 shrink-0 cursor-pointer"
        >
          <CheckCircle2
            className={
              item.status === "completed"
                ? "w-4 h-4 text-[var(--moss)]"
                : "w-4 h-4 text-[var(--border-soft)] hover:text-[var(--moss)]"
            }
          />
        </button>

        <div
          onClick={() => onSelect(item)}
          className="flex-1 min-w-0 cursor-pointer space-y-1"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`font-medium text-base ${
                item.status === "completed" ? "line-through text-[var(--ink-muted)]" : ""
              }`}
            >
              {item.title}
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-[var(--surface-muted)] text-[var(--ink-muted)]">
              {item.category}
            </span>
            {item.booking_required && (
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded border border-[var(--vermilion)]/40 text-[var(--vermilion)]">
                {item.booking_status.replace("_", " ")}
              </span>
            )}
          </div>
          {item.address && (
            <p className="text-xs text-[var(--ink-muted)] truncate">{item.address}</p>
          )}
          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)] tnum">
            {item.expected_duration_mins ? <span>{item.expected_duration_mins} min</span> : null}
            {item.estimated_cost ? (
              <span className="font-medium text-[var(--ink-black)]">
                Est. {formatCurrency(item.estimated_cost, item.currency)}
              </span>
            ) : null}
            <span className="text-[var(--indigo-deep)] underline">Open details</span>
          </div>
        </div>

        {/* Accessible Reorder Controls + Drag Handle */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={onMoveUp}
            disabled={index === 0}
            aria-label="Move activity up"
            className="p-1.5 rounded hover:bg-[var(--surface-muted)] disabled:opacity-30 cursor-pointer"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onMoveDown}
            disabled={index === total - 1}
            aria-label="Move activity down"
            className="p-1.5 rounded hover:bg-[var(--surface-muted)] disabled:opacity-30 cursor-pointer"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            {...attributes}
            {...listeners}
            aria-label="Drag to reorder"
            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink-black)] cursor-grab"
          >
            <GripVertical className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ItineraryPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const {
    state,
    addItineraryItem,
    updateItineraryItem,
    deleteItineraryItem,
    reorderDayItems,
    moveItemToDay,
  } = useTrip();

  const [viewMode, setViewMode] = useState<"timeline" | "calendar" | "list">("timeline");
  const [versionFilter, setVersionFilter] = useState<ItineraryVersion>("main");
  const [selectedDayId, setSelectedDayId] = useState<string>(state.days[0]?.id ?? "day-1");
  const [drawerItem, setDrawerItem] = useState<ItineraryItem | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Sightseeing");
  const [newStart, setNewStart] = useState("10:00");
  const [newEnd, setNewEnd] = useState("12:00");
  const [newCost, setNewCost] = useState("0");

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const versionDays = useMemo(
    () =>
      state.days
        .filter((d) => d.version_name === versionFilter)
        .sort((a, b) => a.day_number - b.day_number),
    [state.days, versionFilter]
  );

  const activeDay = versionDays.find((d) => d.id === selectedDayId) ?? versionDays[0];

  const dayItems = useMemo(() => {
    if (!activeDay) return [];
    return state.itineraryItems
      .filter((i) => i.day_id === activeDay.id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [state.itineraryItems, activeDay]);

  const conflicts = useMemo(() => detectItineraryConflicts(dayItems), [dayItems]);
  const dayTotalJpy = dayItems.reduce((s, i) => s + (i.estimated_cost ?? 0), 0);

  const handleDragEnd = (dayId: string, event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = dayItems.findIndex((i) => i.id === active.id);
    const newIndex = dayItems.findIndex((i) => i.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;
    reorderDayItems(dayId, arrayMove(dayItems, oldIndex, newIndex).map((i) => i.id));
  };

  const handleMoveIndex = (idx: number, delta: number) => {
    if (!activeDay) return;
    const target = idx + delta;
    if (target < 0 || target >= dayItems.length) return;
    reorderDayItems(activeDay.id, arrayMove(dayItems, idx, target).map((i) => i.id));
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !activeDay) return;
    addItineraryItem({
      day_id: activeDay.id,
      title: newTitle.trim(),
      category: newCategory,
      start_time: newStart || undefined,
      end_time: newEnd || undefined,
      expected_duration_mins: 120,
      estimated_cost: Number(newCost) || 0,
      currency: "JPY",
      booking_required: false,
      booking_status: "not_required",
      importance: "medium",
      sort_order: dayItems.length,
      status: "planned",
    });
    setNewTitle("");
    setShowAddDialog(false);
  };

  const cityImg = getCityImage(activeDay?.city ?? "Tokyo");

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Day-by-Day Journal"
        title="Itinerary Journal"
        subtitle="Select a day to plan activities, transit segments, and estimated daily spend."
        actions={
          <Button variant="vermilion" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4" /> Add Activity
          </Button>
        }
      />

      {/* Horizontal Day Selector Rail */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-[var(--border-soft)]">
        {versionDays.map((d) => {
          const isSelected = d.id === activeDay?.id;
          return (
            <button
              key={d.id}
              onClick={() => setSelectedDayId(d.id)}
              className={`px-3 py-2 rounded text-xs shrink-0 transition-colors cursor-pointer tnum ${
                isSelected
                  ? "bg-[var(--indigo-deep)] text-white font-medium"
                  : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              Day {String(d.day_number).padStart(2, "0")} · {d.city}
            </button>
          );
        })}
      </div>

      {/* View & Version Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "main", label: "Main" },
              { id: "rainy_day", label: "Rainy-Day" },
              { id: "budget", label: "Budget" },
              { id: "optional", label: "Optional" },
              { id: "draft", label: "Drafts" },
            ] as const
          ).map((v) => (
            <Button
              key={v.id}
              size="sm"
              variant={versionFilter === v.id ? "secondary" : "ghost"}
              onClick={() => setVersionFilter(v.id)}
            >
              {v.label}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant={viewMode === "timeline" ? "secondary" : "ghost"}
            onClick={() => setViewMode("timeline")}
          >
            <Clock className="w-3.5 h-3.5" /> Timeline
          </Button>
          <Button
            size="sm"
            variant={viewMode === "calendar" ? "secondary" : "ghost"}
            onClick={() => setViewMode("calendar")}
          >
            <Calendar className="w-3.5 h-3.5" /> Calendar
          </Button>
          <Button
            size="sm"
            variant={viewMode === "list" ? "secondary" : "ghost"}
            onClick={() => setViewMode("list")}
          >
            <List className="w-3.5 h-3.5" /> List
          </Button>
        </div>
      </div>

      {viewMode === "calendar" ? (
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {versionDays.map((day) => {
            const items = state.itineraryItems
              .filter((i) => i.day_id === day.id)
              .sort((a, b) => a.sort_order - b.sort_order);
            const cost = items.reduce((s, i) => s + (i.estimated_cost ?? 0), 0);
            return (
              <div
                key={day.id}
                onClick={() => {
                  setSelectedDayId(day.id);
                  setViewMode("timeline");
                }}
                className="p-4 rounded border border-[var(--border-soft)] bg-[var(--surface-paper)] cursor-pointer hover:border-[var(--indigo-deep)] flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between text-xs text-[var(--ink-muted)] tnum">
                    <span>Day {day.day_number}</span>
                    <span className="font-medium text-[var(--indigo-deep)]">{day.city}</span>
                  </div>
                  <h3 className="font-medium text-sm mt-1">{day.title}</h3>
                  <div className="mt-2.5 space-y-1">
                    {items.map((it) => (
                      <div key={it.id} className="text-xs text-[var(--ink-muted)] truncate tnum">
                        {it.start_time || "--:--"} {it.title}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-3 pt-2 border-t border-[var(--border-soft)] text-xs tnum">
                  Est. {formatCurrency(cost, "JPY")}
                </div>
              </div>
            );
          })}
        </div>
      ) : activeDay ? (
        /* 65 / 35 Desktop Split */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 65–70%: Day Masthead + Contextual Photo + Vertical Timeline */}
          <div className="lg:col-span-8 space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--vermilion)] tnum">
                <span>DAY {String(activeDay.day_number).padStart(2, "0")}</span>
                <span>·</span>
                <span>{activeDay.city}</span>
                <VerificationBadge status="needs_verification" />
              </div>
              <h2 className="font-serif text-3xl leading-tight">{activeDay.title}</h2>
              <div className="aspect-[16/5] rounded-md overflow-hidden border border-[var(--border-soft)]">
                <img src={cityImg.src} alt={cityImg.alt} className="w-full h-full object-cover" />
              </div>
            </div>

            {conflicts.length > 0 && (
              <div className="p-3 rounded bg-amber-500/10 border border-amber-500/30 space-y-1">
                {conflicts.map((c, idx) => (
                  <div key={idx} className="flex items-center gap-2 text-xs text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>{c.message}</span>
                  </div>
                ))}
              </div>
            )}

            {dayItems.length === 0 ? (
              <div className="py-10 text-center border-y border-[var(--border-soft)] space-y-3">
                <p className="text-sm text-[var(--ink-muted)]">
                  No activities scheduled for Day {activeDay.day_number} yet.
                </p>
                <Button variant="outline" onClick={() => setShowAddDialog(true)}>
                  <Plus className="w-4 h-4" /> Add your first activity
                </Button>
              </div>
            ) : (
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={(e) => handleDragEnd(activeDay.id, e)}
              >
                <SortableContext items={dayItems.map((i) => i.id)} strategy={verticalListSortingStrategy}>
                  <div className="border-t border-[var(--border-soft)]">
                    {dayItems.map((item, idx) => (
                      <SortableTimelineRow
                        key={item.id}
                        item={item}
                        index={idx}
                        total={dayItems.length}
                        onMoveUp={() => handleMoveIndex(idx, -1)}
                        onMoveDown={() => handleMoveIndex(idx, 1)}
                        onSelect={(it) => setDrawerItem(it)}
                        onToggleComplete={(it) =>
                          updateItineraryItem(it.id, {
                            status: it.status === "completed" ? "planned" : "completed",
                          })
                        }
                      />
                    ))}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </div>

          {/* Right 30–35%: Day Overview Supporting Panel */}
          <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
            <div className="p-5 rounded-md washi-band border border-[var(--border-soft)] space-y-4">
              <SectionLabel>Day Overview</SectionLabel>
              <div className="grid grid-cols-2 gap-3 tnum">
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">Activities</div>
                  <div className="font-serif text-2xl">{dayItems.length}</div>
                </div>
                <div>
                  <div className="text-xs text-[var(--ink-muted)]">Est. Spend</div>
                  <div className="font-serif text-2xl">{formatCurrency(dayTotalJpy, "JPY")}</div>
                </div>
              </div>
              {activeDay.nearest_station && (
                <div className="text-xs pt-2 border-t border-[var(--border-soft)]">
                  <span className="text-[var(--ink-muted)]">Base station: </span>
                  <span className="font-medium">{activeDay.nearest_station}</span>
                </div>
              )}
              <div className="flex flex-col gap-2 pt-2">
                <Link href={`/trip/${tripId}/itinerary/${activeDay.id}`}>
                  <Button variant="outline" size="sm" className="w-full">
                    Open Full Day Editor & Daypack
                  </Button>
                </Link>
                <Link href={`/trip/${tripId}/map`}>
                  <Button variant="primary" size="sm" className="w-full">
                    <MapPin className="w-3.5 h-3.5" /> View Day in Atlas
                  </Button>
                </Link>
              </div>
            </div>
          </aside>
        </div>
      ) : null}

      {/* Add Activity Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <SurfaceCard className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Add Activity — Day {activeDay?.day_number}</h2>
              <button onClick={() => setShowAddDialog(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddActivity} className="space-y-3">
              <Input
                required
                placeholder="Activity title"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />
              <Select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                <option value="Sightseeing">Sightseeing</option>
                <option value="Food">Food</option>
                <option value="Shopping">Shopping</option>
                <option value="Gaming">Gaming</option>
                <option value="Cherry blossoms">Cherry blossoms</option>
                <option value="Theme parks">Theme parks</option>
                <option value="Cultural experiences">Cultural experiences</option>
                <option value="Transportation">Transportation</option>
              </Select>
              <div className="grid grid-cols-2 gap-2">
                <Input type="time" value={newStart} onChange={(e) => setNewStart(e.target.value)} />
                <Input type="time" value={newEnd} onChange={(e) => setNewEnd(e.target.value)} />
              </div>
              <Input
                type="number"
                placeholder="Estimated cost (JPY)"
                value={newCost}
                onChange={(e) => setNewCost(e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Add
                </Button>
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}

      {/* Activity Detail Drawer */}
      {drawerItem && (
        <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
          <div className="w-full max-w-md bg-[var(--surface-paper)] h-full p-6 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[var(--border-soft)]">
              <div>
                <SectionLabel>{drawerItem.category}</SectionLabel>
                <h2 className="font-serif text-2xl mt-1">{drawerItem.title}</h2>
              </div>
              <button onClick={() => setDrawerItem(null)} aria-label="Close drawer" className="cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {drawerItem.address && (
                <div>
                  <SectionLabel>Address</SectionLabel>
                  <p className="text-xs mt-0.5">{drawerItem.address}</p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 tnum">
                <div>
                  <SectionLabel>Start Time</SectionLabel>
                  <Input
                    type="time"
                    value={drawerItem.start_time ?? ""}
                    onChange={(e) => {
                      updateItineraryItem(drawerItem.id, { start_time: e.target.value });
                      setDrawerItem({ ...drawerItem, start_time: e.target.value });
                    }}
                  />
                </div>
                <div>
                  <SectionLabel>Move to Day</SectionLabel>
                  <Select
                    value={drawerItem.day_id}
                    onChange={(e) => {
                      moveItemToDay(drawerItem.id, e.target.value);
                      setDrawerItem({ ...drawerItem, day_id: e.target.value });
                    }}
                  >
                    {state.days.map((d) => (
                      <option key={d.id} value={d.id}>
                        Day {d.day_number}: {d.city}
                      </option>
                    ))}
                  </Select>
                </div>
              </div>
              <div>
                <SectionLabel>Notes</SectionLabel>
                <Textarea
                  rows={3}
                  value={drawerItem.notes ?? ""}
                  onChange={(e) => {
                    updateItineraryItem(drawerItem.id, { notes: e.target.value });
                    setDrawerItem({ ...drawerItem, notes: e.target.value });
                  }}
                  placeholder="Personal reminders, ticket notes..."
                />
              </div>
              {drawerItem.osm_url && (
                <a
                  href={drawerItem.osm_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--indigo-deep)] hover:underline"
                >
                  Open in OpenStreetMap <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>

            <div className="pt-4 border-t border-[var(--border-soft)] flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  deleteItineraryItem(drawerItem.id);
                  setDrawerItem(null);
                }}
                className="text-[var(--vermilion)]"
              >
                <Trash2 className="w-4 h-4" /> Delete Activity
              </Button>
              <Button variant="primary" onClick={() => setDrawerItem(null)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
