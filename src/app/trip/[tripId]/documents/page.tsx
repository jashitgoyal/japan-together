"use client";

import React, { useState } from "react";
import { Upload, FileText, Trash2, ExternalLink, Download, ShieldAlert, Plus, X } from "lucide-react";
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
import type { DocumentChecklistItem, DocumentStatus } from "@/types/trip";

export default function DocumentsPage() {
  const { state, supabaseEnabled, addDocumentItem, updateDocumentItem, deleteDocumentItem } = useTrip();
  const [selectedTraveller, setSelectedTraveller] = useState<string>(state.travellers[0]?.id ?? "traveller-a");
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("Visa");
  const [newReq, setNewReq] = useState<"required" | "recommended" | "optional">("required");
  const [drawerDoc, setDrawerDoc] = useState<DocumentChecklistItem | null>(null);

  const travellerDocs = state.documents.filter((d) => d.traveller_id === selectedTraveller);
  const completedCount = travellerDocs.filter((d) => d.status === "completed").length;
  const missingRequired = travellerDocs.filter(
    (d) => d.requirement_level === "required" && d.status !== "completed" && d.status !== "not_applicable"
  ).length;
  const optionalCount = travellerDocs.filter((d) => d.requirement_level === "optional").length;
  const attachedCount = travellerDocs.filter((d) => Boolean(d.file_name)).length;
  const readinessPct = travellerDocs.length ? Math.round((completedCount / travellerDocs.length) * 100) : 0;

  const categories = Array.from(new Set(travellerDocs.map((d) => d.category_name)));

  const handleAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    addDocumentItem({
      category_name: newCategory,
      traveller_id: selectedTraveller,
      title: newTitle.trim(),
      requirement_level: newReq,
      status: "not_started",
    });
    setNewTitle("");
  };

  const handleFileAttach = (docId: string, file: File | undefined) => {
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      alert("Please choose a file under 10 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : undefined;
      updateDocumentItem(docId, {
        file_name: file.name,
        file_size: file.size,
        file_mime: file.type,
        file_data_url: dataUrl,
        status: "ready_for_review",
      });
      if (drawerDoc?.id === docId) {
        setDrawerDoc((prev) =>
          prev
            ? {
                ...prev,
                file_name: file.name,
                file_size: file.size,
                file_mime: file.type,
                file_data_url: dataUrl,
                status: "ready_for_review",
              }
            : null
        );
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Document Vault"
        title="Documents & Visa"
        subtitle="Track passport, Mumbai Consulate visa requirements, and entry documents independently per traveller."
      />

      {/* Explicit Device-Only Security Notice when Supabase is unconfigured */}
      {!supabaseEnabled && (
        <div className="p-3.5 rounded-md washi-band border border-[var(--border-soft)] flex items-start gap-2.5 text-xs text-[var(--ink-muted)]">
          <ShieldAlert className="w-4 h-4 text-[var(--vermilion)] shrink-0 mt-0.5" />
          <span>
            <strong className="text-[var(--ink-black)]">Stored on this device only:</strong> Cloud storage is not
            configured. Attached files are saved locally in your browser&apos;s IndexedDB and are not shared with the other traveller until Supabase Storage is connected.
          </span>
        </div>
      )}

      {/* Traveller Switcher + Readiness Bar */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {state.travellers.map((t) => {
            const active = selectedTraveller === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setSelectedTraveller(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md border text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--indigo-deep)] text-white border-[var(--indigo-deep)]"
                    : "bg-[var(--surface-paper)] border-[var(--border-soft)] hover:bg-[var(--surface-muted)]"
                }`}
              >
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: active ? "#fff" : t.color_token }} />
                {t.display_name}
              </button>
            );
          })}
        </div>

        <div className="py-4 border-y border-[var(--border-soft)] space-y-2.5 tnum">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap gap-4">
              <span><strong>{completedCount}</strong> completed</span>
              <span className={missingRequired > 0 ? "text-[var(--vermilion)] font-medium" : ""}>
                <strong>{missingRequired}</strong> required missing
              </span>
              <span className="text-[var(--ink-muted)]"><strong>{optionalCount}</strong> optional</span>
              <span className="text-[var(--ink-muted)]"><strong>{attachedCount}</strong> files attached</span>
            </div>
            <span className="font-medium">{readinessPct}% ready</span>
          </div>
          <div className="h-2 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden">
            <div className="h-full bg-[var(--moss)] transition-all" style={{ width: `${readinessPct}%` }} />
          </div>
        </div>
      </div>

      {/* Add Custom Document */}
      <form onSubmit={handleAddDoc} className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
        <Input
          required
          placeholder="Document title (e.g., Leave approval letter)"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="sm:col-span-2"
        />
        <Select value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
          <option value="Identity">Identity</option>
          <option value="Visa">Visa</option>
          <option value="Flights and arrival">Flights and arrival</option>
          <option value="Accommodation">Accommodation</option>
          <option value="Supporting documents">Supporting documents</option>
          <option value="Emergency copies">Emergency copies</option>
        </Select>
        <div className="flex gap-2">
          <Select value={newReq} onChange={(e) => setNewReq(e.target.value as typeof newReq)}>
            <option value="required">Required</option>
            <option value="recommended">Recommended</option>
            <option value="optional">Optional</option>
          </Select>
          <Button type="submit" variant="vermilion">
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </form>

      {/* Categorised Document Vault (Ruled Rows) */}
      <div className="space-y-6">
        {categories.map((cat) => {
          const items = travellerDocs.filter((d) => d.category_name === cat);
          const doneInCat = items.filter((d) => d.status === "completed").length;
          return (
            <section key={cat} className="space-y-2">
              <div className="flex items-baseline justify-between border-b border-[var(--border-soft)] pb-1.5">
                <h2 className="font-serif text-xl">{cat}</h2>
                <span className="text-xs text-[var(--ink-muted)] tnum">
                  {doneInCat} / {items.length}
                </span>
              </div>
              <div className="divide-y divide-[var(--border-soft)]">
                {items.map((doc) => (
                  <div
                    key={doc.id}
                    onClick={() => setDrawerDoc(doc)}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[var(--surface-washi)]/60 px-2 rounded cursor-pointer transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-[var(--indigo-deep)] shrink-0" />
                      <div className="min-w-0">
                        <div className="text-sm font-medium truncate">{doc.title}</div>
                        <div className="text-xs text-[var(--ink-muted)] tnum">
                          <span className="capitalize">{doc.requirement_level}</span>
                          {doc.file_name ? ` · Attached: ${doc.file_name}` : " · No file attached"}
                          {doc.expiry_date ? ` · Expires ${doc.expiry_date}` : ""}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pl-6 sm:pl-0 shrink-0" onClick={(e) => e.stopPropagation()}>
                      <Select
                        aria-label="Document status"
                        value={doc.status}
                        onChange={(e) => updateDocumentItem(doc.id, { status: e.target.value as DocumentStatus })}
                        className="w-36 py-1 text-xs min-h-[32px]"
                      >
                        <option value="not_started">Not started</option>
                        <option value="in_progress">In progress</option>
                        <option value="ready_for_review">Ready for review</option>
                        <option value="completed">Completed</option>
                        <option value="needs_replacement">Needs replacement</option>
                        <option value="not_applicable">Not applicable</option>
                      </Select>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {/* Official Mumbai Consulate Reference Footer */}
      <div className="p-4 rounded-md washi-band border border-[var(--border-soft)] space-y-2 text-xs">
        <div className="font-medium">Official Visa & Entry Sources (Verify before applying)</div>
        <div className="flex flex-wrap gap-3">
          {[
            { label: "Consulate-General of Japan in Mumbai", url: "https://www.mumbai.in.emb-japan.go.jp/itpr_en/visa_information.html" },
            { label: "Japan eVISA (Mumbai)", url: "https://www.mumbai.in.emb-japan.go.jp/itpr_en/11_000001_00637.html" },
            { label: "Visit Japan Web", url: "https://www.vjw.digital.go.jp/" },
          ].map((s) => (
            <a
              key={s.url}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--indigo-deep)] hover:underline inline-flex items-center gap-1"
            >
              {s.label} <ExternalLink className="w-3 h-3" />
            </a>
          ))}
        </div>
      </div>

      {/* Document Detail & Upload Drawer */}
      {drawerDoc && (
        <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
          <div className="w-full max-w-md bg-[var(--surface-paper)] h-full p-6 overflow-y-auto space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-2 pb-4 border-b border-[var(--border-soft)]">
              <div>
                <SectionLabel>{drawerDoc.category_name}</SectionLabel>
                <h2 className="font-serif text-2xl mt-1">{drawerDoc.title}</h2>
              </div>
              <button onClick={() => setDrawerDoc(null)} className="cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <SectionLabel>Status</SectionLabel>
                <Select
                  value={drawerDoc.status}
                  onChange={(e) => {
                    const status = e.target.value as DocumentStatus;
                    updateDocumentItem(drawerDoc.id, { status });
                    setDrawerDoc({ ...drawerDoc, status });
                  }}
                >
                  <option value="not_started">Not started</option>
                  <option value="in_progress">In progress</option>
                  <option value="ready_for_review">Ready for review</option>
                  <option value="completed">Completed</option>
                  <option value="needs_replacement">Needs replacement</option>
                  <option value="not_applicable">Not applicable</option>
                </Select>
              </div>

              <div>
                <SectionLabel>Expiry Date (Optional)</SectionLabel>
                <Input
                  type="date"
                  value={drawerDoc.expiry_date ?? ""}
                  onChange={(e) => {
                    updateDocumentItem(drawerDoc.id, { expiry_date: e.target.value || null });
                    setDrawerDoc({ ...drawerDoc, expiry_date: e.target.value || null });
                  }}
                />
              </div>

              <div>
                <SectionLabel>Notes</SectionLabel>
                <Textarea
                  rows={3}
                  value={drawerDoc.notes ?? ""}
                  onChange={(e) => {
                    updateDocumentItem(drawerDoc.id, { notes: e.target.value });
                    setDrawerDoc({ ...drawerDoc, notes: e.target.value });
                  }}
                  placeholder="Checklist notes..."
                />
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-soft)]">
                <SectionLabel>Attachment</SectionLabel>
                <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded border border-[var(--border-soft)] bg-[var(--bg-ivory)] text-xs font-medium hover:bg-[var(--surface-muted)] cursor-pointer">
                  <Upload className="w-4 h-4" />
                  <span>{drawerDoc.file_name ? `Replace (${drawerDoc.file_name})` : "Upload PDF / JPG / PNG"}</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleFileAttach(drawerDoc.id, e.target.files?.[0])}
                  />
                </label>

                {drawerDoc.file_data_url && drawerDoc.file_name && (
                  <div className="space-y-2 pt-2">
                    {drawerDoc.file_data_url.startsWith("data:image") && (
                      <img
                        src={drawerDoc.file_data_url}
                        alt={drawerDoc.file_name}
                        className="max-h-56 rounded border border-[var(--border-soft)]"
                      />
                    )}
                    <a
                      href={drawerDoc.file_data_url}
                      download={drawerDoc.file_name}
                      className="inline-flex items-center gap-1 text-xs text-[var(--indigo-deep)] underline"
                    >
                      <Download className="w-3.5 h-3.5" /> Download {drawerDoc.file_name}
                    </a>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-soft)] flex justify-between">
              <Button
                variant="outline"
                onClick={() => {
                  deleteDocumentItem(drawerDoc.id);
                  setDrawerDoc(null);
                }}
                className="text-[var(--vermilion)]"
              >
                <Trash2 className="w-4 h-4" /> Delete
              </Button>
              <Button variant="primary" onClick={() => setDrawerDoc(null)}>
                Done
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
