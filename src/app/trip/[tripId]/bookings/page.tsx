"use client";

import React, { useState } from "react";
import { Ticket, Plus, Trash2, QrCode, X, Upload, ChevronDown, ChevronUp } from "lucide-react";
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
import { formatCurrency } from "@/lib/utils";
import type { Booking, BookingStatus } from "@/types/trip";

export default function BookingsPage() {
  const { state, addBooking, updateBooking, deleteBooking } = useTrip();

  const [typeFilter, setTypeFilter] = useState("All");
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("International flights");
  const [provider, setProvider] = useState("");
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState("INR");
  const [refCode, setRefCode] = useState("");
  const [deadline, setDeadline] = useState("");
  const [notes, setNotes] = useState("");
  const [walletBooking, setWalletBooking] = useState<Booking | null>(null);

  const typeGroups = [
    { label: "All", match: () => true },
    { label: "Flights", match: (c: string) => c.toLowerCase().includes("flight") },
    { label: "Stays", match: (c: string) => c.toLowerCase().includes("accommodation") },
    { label: "Rail", match: (c: string) => c.toLowerCase().includes("shinkansen") || c.toLowerCase().includes("train") },
    { label: "Attractions", match: (c: string) => c.toLowerCase().includes("theme") || c.toLowerCase().includes("museum") },
    {
      label: "Other",
      match: (c: string) =>
        !c.toLowerCase().includes("flight") &&
        !c.toLowerCase().includes("accommodation") &&
        !c.toLowerCase().includes("shinkansen") &&
        !c.toLowerCase().includes("train") &&
        !c.toLowerCase().includes("theme") &&
        !c.toLowerCase().includes("museum"),
    },
  ];

  const activeGroup = typeGroups.find((g) => g.label === typeFilter) ?? typeGroups[0];
  const filteredBookings = state.bookings.filter((b) => activeGroup.match(b.category));

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addBooking({
      title: title.trim(),
      category,
      provider: provider.trim() || undefined,
      booking_reference: refCode.trim() || undefined,
      traveller_ids: state.travellers.map((t) => t.id),
      booking_date: date || undefined,
      cancellation_deadline: deadline || undefined,
      notes: notes.trim() || undefined,
      amount: Number(amount) || 0,
      currency,
      payment_status: "unpaid",
      confirmation_status: "researching",
      offline_saved: true,
    });
    setTitle("");
    setProvider("");
    setRefCode("");
    setDate("");
    setAmount("");
    setDeadline("");
    setNotes("");
    setShowAddDialog(false);
    setShowAdvanced(false);
  };

  const handleAttachTicket = (bookingId: string, file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      updateBooking(bookingId, {
        attachment_name: file.name,
        attachment_data_url: typeof reader.result === "string" ? reader.result : undefined,
        offline_saved: true,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Travel Wallet"
        title="Bookings & Tickets"
        subtitle="Store flights, accommodation confirmations, Shinkansen reservations, and attraction passes."
        actions={
          <Button variant="vermilion" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4" /> Add booking
          </Button>
        }
      />

      {/* Compact Type Navigation with Live Counts */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--border-soft)] pb-3">
        {typeGroups.map((g) => {
          const count = state.bookings.filter((b) => g.match(b.category)).length;
          const active = typeFilter === g.label;
          return (
            <button
              key={g.label}
              onClick={() => setTypeFilter(g.label)}
              className={`px-3 py-1.5 rounded text-xs transition-colors cursor-pointer tnum ${
                active
                  ? "bg-[var(--indigo-deep)] text-white font-medium"
                  : "text-[var(--ink-muted)] hover:bg-[var(--surface-muted)]"
              }`}
            >
              {g.label} <span className="opacity-75 ml-1">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Empty State or Ticket Records */}
      {filteredBookings.length === 0 ? (
        <div className="py-16 text-center max-w-md mx-auto space-y-3">
          <div className="w-12 h-12 rounded-full bg-[var(--surface-washi)] border border-[var(--border-soft)] flex items-center justify-center mx-auto">
            <Ticket className="w-5 h-5 text-[var(--vermilion)]" />
          </div>
          <h2 className="font-serif text-2xl">Your travel wallet is empty</h2>
          <p className="text-sm text-[var(--ink-muted)]">
            Flights, hotel confirmations, Shinkansen tickets, and attraction passes added by either traveller appear here chronologically.
          </p>
          <div className="pt-2">
            <Button variant="vermilion" onClick={() => setShowAddDialog(true)}>
              <Plus className="w-4 h-4" /> Add your first booking
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredBookings.map((b) => (
            <div
              key={b.id}
              className="p-5 rounded-md bg-[var(--surface-paper)] border border-[var(--border-soft)] border-l-4 border-l-[var(--indigo-deep)] flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--vermilion)]">
                    {b.category}
                  </span>
                  {b.booking_reference && (
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)]">
                      Ref: {b.booking_reference}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl">{b.title}</h3>
                <div className="text-xs text-[var(--ink-muted)] tnum">
                  {b.provider || "Provider TBD"}
                  {b.booking_date ? ` · ${b.booking_date}` : " · Date TBD"}
                  {b.amount > 0 ? ` · ${formatCurrency(b.amount, b.currency)}` : ""}
                  {b.cancellation_deadline ? ` · Free cancel by ${b.cancellation_deadline}` : ""}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Select
                  value={b.confirmation_status}
                  onChange={(e) =>
                    updateBooking(b.id, { confirmation_status: e.target.value as BookingStatus })
                  }
                  className="w-36 py-1 text-xs min-h-[34px]"
                >
                  <option value="researching">Researching</option>
                  <option value="price_tracking">Price tracking</option>
                  <option value="ready_to_book">Ready to book</option>
                  <option value="booked">Booked</option>
                  <option value="payment_pending">Payment pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </Select>

                <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[var(--border-soft)] bg-[var(--bg-ivory)] text-xs cursor-pointer min-h-[34px]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{b.attachment_name ? "Ticket Saved" : "Attach"}</span>
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="hidden"
                    onChange={(e) => handleAttachTicket(b.id, e.target.files?.[0])}
                  />
                </label>

                <Button size="sm" variant="primary" onClick={() => setWalletBooking(b)}>
                  <QrCode className="w-3.5 h-3.5" /> View Ticket
                </Button>

                <button
                  onClick={() => deleteBooking(b.id)}
                  aria-label="Delete booking"
                  className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Booking Progressive-Disclosure Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <SurfaceCard className="w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Add Booking</h2>
              <button onClick={() => setShowAddDialog(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <Input
                required
                placeholder="Booking title (e.g., ANA Mumbai–Tokyo)"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-3">
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="International flights">International flights</option>
                  <option value="Accommodation">Accommodation</option>
                  <option value="Shinkansen">Shinkansen</option>
                  <option value="Theme park tickets">Theme park tickets</option>
                  <option value="Museum tickets">Museum tickets</option>
                  <option value="Travel insurance">Travel insurance</option>
                  <option value="eSIM purchases">eSIM purchases</option>
                </Select>
                <Input placeholder="Provider" value={provider} onChange={(e) => setProvider(e.target.value)} />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
                <Input type="number" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
                <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="INR">INR</option>
                  <option value="JPY">JPY</option>
                </Select>
              </div>

              <button
                type="button"
                onClick={() => setShowAdvanced((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--indigo-deep)] hover:underline cursor-pointer"
              >
                {showAdvanced ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                {showAdvanced ? "Hide optional details" : "Add confirmation ref, deadline & notes"}
              </button>

              {showAdvanced && (
                <div className="space-y-2.5 pt-2 border-t border-[var(--border-soft)]">
                  <div className="grid grid-cols-2 gap-2">
                    <Input placeholder="Ref / PNR" value={refCode} onChange={(e) => setRefCode(e.target.value)} />
                    <Input
                      type="date"
                      title="Cancellation deadline"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                    />
                  </div>
                  <Textarea rows={2} placeholder="Notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Save Booking
                </Button>
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}

      {/* Full-Screen Ticket Display Modal */}
      {walletBooking && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <SurfaceCard className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <SectionLabel>Ticket Pass</SectionLabel>
              <button onClick={() => setWalletBooking(null)} className="cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div>
              <h2 className="font-serif text-2xl">{walletBooking.title}</h2>
              <p className="text-xs text-[var(--ink-muted)] mt-1">
                {walletBooking.provider} · {walletBooking.booking_date || "Date TBD"}
              </p>
            </div>
            <div className="p-4 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] text-center">
              <div className="text-xs text-[var(--ink-muted)]">Booking Reference</div>
              <div className="font-mono text-2xl font-semibold tracking-wider mt-1">
                {walletBooking.booking_reference || "NOT ENTERED"}
              </div>
            </div>
            {walletBooking.attachment_data_url && walletBooking.attachment_name && (
              <div className="text-center">
                {walletBooking.attachment_data_url.startsWith("data:image") ? (
                  <img
                    src={walletBooking.attachment_data_url}
                    alt={walletBooking.attachment_name}
                    className="max-h-64 mx-auto rounded border border-[var(--border-soft)]"
                  />
                ) : (
                  <a
                    href={walletBooking.attachment_data_url}
                    download={walletBooking.attachment_name}
                    className="inline-block px-4 py-2 rounded bg-[var(--indigo-deep)] text-white text-xs"
                  >
                    Open / Download {walletBooking.attachment_name}
                  </a>
                )}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
