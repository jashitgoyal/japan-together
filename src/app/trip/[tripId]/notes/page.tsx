"use client";

import React, { useState } from "react";
import { Plus, Trash2, Send, X } from "lucide-react";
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

export default function NotesPage() {
  const { state, addNote, updateNote, deleteNote, addComment, updateDecision, addDecision } = useTrip();

  const [selectedNoteId, setSelectedNoteId] = useState<string>(state.notes[0]?.id ?? "");
  const [selectedNotebook, setSelectedNotebook] = useState<string>("All");
  const [showNewNoteModal, setShowNewNoteModal] = useState(false);

  const [noteTitle, setNoteTitle] = useState("");
  const [notebook, setNotebook] = useState("General Japan research");
  const [noteContent, setNoteContent] = useState("");
  const [commentText, setCommentText] = useState("");
  const [newDecision, setNewDecision] = useState("");
  const [newOptions, setNewOptions] = useState("");

  const notebooks = ["All", ...Array.from(new Set(state.notes.map((n) => n.notebook)))];
  const visibleNotes = state.notes.filter((n) => selectedNotebook === "All" || n.notebook === selectedNotebook);
  const activeNote = visibleNotes.find((n) => n.id === selectedNoteId) ?? visibleNotes[0];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Shared Research Notebook"
        title="Notes, Discussions & Decisions"
        subtitle="Three-area workspace: notebooks on the left, active note in the centre, and trip discussion on the right."
        actions={
          <Button variant="vermilion" onClick={() => setShowNewNoteModal(true)}>
            <Plus className="w-4 h-4" /> New Note
          </Button>
        }
      />

      {/* Three-Area Desktop Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Notebooks & Notes Index */}
        <div className="lg:col-span-3 space-y-4">
          <SectionLabel>Notebooks</SectionLabel>
          <div className="flex flex-wrap lg:flex-col gap-1">
            {notebooks.map((nb) => (
              <button
                key={nb}
                onClick={() => setSelectedNotebook(nb)}
                className={`text-left px-3 py-1.5 rounded text-xs cursor-pointer ${
                  selectedNotebook === nb
                    ? "bg-[var(--indigo-deep)] text-white font-medium"
                    : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                {nb}
              </button>
            ))}
          </div>

          <div className="pt-2 border-t border-[var(--border-soft)] space-y-1">
            <SectionLabel className="mb-1.5">Notes ({visibleNotes.length})</SectionLabel>
            {visibleNotes.map((n) => (
              <button
                key={n.id}
                onClick={() => setSelectedNoteId(n.id)}
                className={`w-full text-left p-2.5 rounded text-xs cursor-pointer border ${
                  activeNote?.id === n.id
                    ? "bg-[var(--surface-paper)] border-[var(--indigo-deep)] font-medium"
                    : "border-transparent hover:bg-[var(--surface-muted)]"
                }`}
              >
                <div className="truncate">{n.title}</div>
                <div className="text-[10px] text-[var(--ink-muted)] mt-0.5">{n.notebook}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Centre: Selected Note Editor */}
        <div className="lg:col-span-5">
          {activeNote ? (
            <SurfaceCard className="p-6 space-y-4">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border-soft)]">
                <div className="flex-1">
                  <SectionLabel>{activeNote.notebook}</SectionLabel>
                  <Input
                    value={activeNote.title}
                    onChange={(e) => updateNote(activeNote.id, { title: e.target.value })}
                    className="font-serif text-2xl border-0 px-0 bg-transparent focus:ring-0"
                  />
                </div>
                <button
                  onClick={() => deleteNote(activeNote.id)}
                  aria-label="Delete note"
                  className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <Textarea
                rows={10}
                value={activeNote.content}
                onChange={(e) => updateNote(activeNote.id, { content: e.target.value })}
                placeholder="Write research notes..."
                className="border-0 px-0 bg-transparent focus:ring-0 leading-relaxed"
              />
              <div className="text-[11px] text-[var(--ink-muted)] tnum pt-2 border-t border-[var(--border-soft)]">
                Last updated: {new Date(activeNote.updated_at).toLocaleString()}
              </div>
            </SurfaceCard>
          ) : (
            <div className="py-12 text-center border-y border-[var(--border-soft)] text-sm text-[var(--ink-muted)]">
              Select a note or create a new one.
            </div>
          )}
        </div>

        {/* Right: Trip Discussion */}
        <aside className="lg:col-span-4 p-5 rounded-md washi-band border border-[var(--border-soft)] space-y-4">
          <SectionLabel>Trip Discussion</SectionLabel>
          <div className="space-y-2.5 max-h-80 overflow-y-auto">
            {state.comments.map((c) => (
              <div key={c.id} className="p-3 rounded bg-[var(--surface-paper)] border border-[var(--border-soft)] text-xs">
                <div className="flex items-center justify-between font-medium">
                  <span>{c.author_name}</span>
                  <span className="text-[10px] text-[var(--ink-muted)] tnum">
                    {new Date(c.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                <p className="mt-1 text-[var(--ink-muted)]">{c.body}</p>
              </div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!commentText.trim()) return;
              addComment(commentText.trim());
              setCommentText("");
            }}
            className="flex gap-2 pt-2 border-t border-[var(--border-soft)]"
          >
            <Input
              placeholder="Post a message..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
            />
            <Button type="submit" size="sm">
              <Send className="w-3.5 h-3.5" />
            </Button>
          </form>
        </aside>
      </div>

      {/* Compact Decision Log */}
      <section className="space-y-3 pt-4 border-t border-[var(--border-soft)]">
        <SectionLabel>Decision Log</SectionLabel>
        <div className="divide-y divide-[var(--border-soft)] border-b border-[var(--border-soft)]">
          {state.decisions.map((d) => (
            <div key={d.id} className="py-3 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center text-xs">
              <div className="sm:col-span-3 font-medium">{d.decision_title}</div>
              <div className="sm:col-span-4 text-[var(--ink-muted)]">{d.options}</div>
              <div className="sm:col-span-3">
                <Input
                  value={d.selected_option}
                  onChange={(e) => updateDecision(d.id, { selected_option: e.target.value })}
                  className="py-1 text-xs min-h-[32px]"
                />
              </div>
              <div className="sm:col-span-2">
                <Select
                  value={d.status}
                  onChange={(e) =>
                    updateDecision(d.id, { status: e.target.value as "open" | "decided" | "reopened" })
                  }
                  className="py-1 text-xs min-h-[32px]"
                >
                  <option value="open">Pending / Open</option>
                  <option value="decided">Decided</option>
                  <option value="reopened">Reopened</option>
                </Select>
              </div>
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newDecision.trim()) return;
            addDecision({
              decision_title: newDecision.trim(),
              options: newOptions.trim() || "TBD",
              selected_option: "Pending",
              status: "open",
            });
            setNewDecision("");
            setNewOptions("");
          }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2"
        >
          <Input placeholder="New decision..." value={newDecision} onChange={(e) => setNewDecision(e.target.value)} />
          <Input placeholder="Options..." value={newOptions} onChange={(e) => setNewOptions(e.target.value)} />
          <Button type="submit" variant="outline">
            Add Decision
          </Button>
        </form>
      </section>

      {/* New Note Modal */}
      {showNewNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <SurfaceCard className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">New Research Note</h2>
              <button onClick={() => setShowNewNoteModal(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noteTitle.trim()) return;
                addNote({
                  notebook,
                  title: noteTitle.trim(),
                  content: noteContent.trim(),
                  tags: [],
                });
                setNoteTitle("");
                setNoteContent("");
                setShowNewNoteModal(false);
              }}
              className="space-y-3"
            >
              <Input
                required
                placeholder="Note title"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
              />
              <Select value={notebook} onChange={(e) => setNotebook(e.target.value)}>
                <option value="General Japan research">General Japan research</option>
                <option value="Tokyo">Tokyo</option>
                <option value="Kyoto">Kyoto</option>
                <option value="Food">Food</option>
                <option value="Shopping">Shopping</option>
                <option value="Visa">Visa</option>
              </Select>
              <Textarea
                rows={4}
                placeholder="Write notes..."
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowNewNoteModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Save Note
                </Button>
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
