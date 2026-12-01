"use client";

import React, { useState } from "react";
import { CheckSquare, Square, Plus, Trash2, X } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  Button,
  Input,
  Select,
} from "@/components/shared/ui-primitives";

export default function PreparationPage() {
  const { state, addPreparationTask, updatePreparationTask, deletePreparationTask } = useTrip();
  const [showAddModal, setShowAddModal] = useState(false);
  const [title, setTitle] = useState("");
  const [phase, setPhase] = useState("Approximately 30 days before");

  const phases = [
    "Several months before",
    "Approximately 90 days before",
    "Approximately 60 days before",
    "Approximately 30 days before",
    "Approximately 14 days before",
    "Approximately 7 days before",
    "Approximately 1 day before",
    "During the trip",
    "After returning",
  ];

  const computeTargetDate = (daysBefore: number) => {
    if (!state.trip.dates_finalised || !state.trip.departure_date) return null;
    const dep = new Date(state.trip.departure_date);
    if (Number.isNaN(dep.getTime())) return null;
    dep.setDate(dep.getDate() - daysBefore);
    return dep.toISOString().slice(0, 10);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Countdown Timeline"
        title="Pre-Trip Preparation"
        subtitle={
          state.trip.dates_finalised && state.trip.departure_date
            ? `Deadlines calculated automatically relative to ${state.trip.departure_date}.`
            : "Showing relative time windows while March 2027 dates remain flexible."
        }
        actions={
          <Button variant="vermilion" onClick={() => setShowAddModal(true)}>
            <Plus className="w-4 h-4" /> Add Task
          </Button>
        }
      />

      {/* Vertical Preparation Timeline */}
      <div className="relative pl-6 border-l-2 border-[var(--border-soft)] space-y-8">
        {phases.map((p) => {
          const tasks = state.preparationTasks.filter((t) => t.phase_group === p);
          if (tasks.length === 0) return null;
          return (
            <section key={p} className="relative space-y-2.5">
              <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-[var(--indigo-deep)] border-2 border-[var(--bg-ivory)]" />
              <h2 className="font-serif text-xl">{p}</h2>
              <div className="divide-y divide-[var(--border-soft)] border-t border-b border-[var(--border-soft)]">
                {tasks.map((task) => {
                  const target = computeTargetDate(task.days_before_departure);
                  return (
                    <div key={task.id} className="py-3 flex items-center justify-between gap-3">
                      <button
                        onClick={() => updatePreparationTask(task.id, { is_completed: !task.is_completed })}
                        className="flex items-center gap-3 text-left cursor-pointer"
                      >
                        {task.is_completed ? (
                          <CheckSquare className="w-4 h-4 text-[var(--moss)] shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
                        )}
                        <div>
                          <div className={`text-sm ${task.is_completed ? "line-through text-[var(--ink-muted)]" : "font-medium"}`}>
                            {task.title}
                          </div>
                          {target && (
                            <div className="text-[11px] text-[var(--ink-muted)] tnum">Due {target}</div>
                          )}
                        </div>
                      </button>
                      <button
                        onClick={() => deletePreparationTask(task.id)}
                        aria-label="Delete task"
                        className="p-1 text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Add Task Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <SurfaceCard className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Add Preparation Task</h2>
              <button onClick={() => setShowAddModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!title.trim()) return;
                addPreparationTask({
                  title: title.trim(),
                  phase_group: phase,
                  days_before_departure: 30,
                  is_completed: false,
                });
                setTitle("");
                setShowAddModal(false);
              }}
              className="space-y-3"
            >
              <Input
                required
                placeholder="Task description"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <Select value={phase} onChange={(e) => setPhase(e.target.value)}>
                {phases.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Save Task
                </Button>
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
