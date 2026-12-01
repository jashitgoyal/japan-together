import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ItineraryItem, Expense, Traveller } from "@/types/trip";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency: "INR" | "JPY" | string = "INR"): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (currency === "JPY") {
    return `¥${Math.round(safe).toLocaleString("en-IN")}`;
  }
  if (currency === "INR") {
    return `₹${Math.round(safe).toLocaleString("en-IN")}`;
  }
  return `${currency} ${safe.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function calculateDaysAndNights(departureDate?: string | null, returnDate?: string | null, fallbackDays = 15) {
  if (!departureDate || !returnDate) {
    return {
      days: fallbackDays,
      nights: Math.max(0, fallbackDays - 1),
      daysRemaining: null as number | null,
      isConfirmed: false,
    };
  }
  const start = new Date(departureDate);
  const end = new Date(returnDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
    return {
      days: fallbackDays,
      nights: Math.max(0, fallbackDays - 1),
      daysRemaining: null as number | null,
      isConfirmed: false,
    };
  }
  const diffMs = end.getTime() - start.getTime();
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  const days = nights + 1;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const daysRemaining = Math.ceil((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return { days, nights, daysRemaining, isConfirmed: true };
}

export function timeToMinutes(t?: string | null): number | null {
  if (!t) return null;
  const parts = t.split(":");
  if (parts.length < 2) return null;
  const h = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
}

export interface ScheduleConflict {
  itemId: string;
  type: "overlap" | "travel_buffer" | "packed_day";
  message: string;
}

export function detectItineraryConflicts(items: ItineraryItem[]): ScheduleConflict[] {
  const conflicts: ScheduleConflict[] = [];
  const active = items.filter((i) => i.status !== "archived" && i.status !== "skipped");

  if (active.length > 7) {
    conflicts.push({
      itemId: active[active.length - 1].id,
      type: "packed_day",
      message: `Day has ${active.length} planned activities — consider leaving buffer time for transit and rest.`,
    });
  }

  const timed = active
    .map((item) => ({
      item,
      start: timeToMinutes(item.start_time),
      end: timeToMinutes(item.end_time) ?? ((timeToMinutes(item.start_time) ?? 0) + (item.expected_duration_mins ?? 60)),
    }))
    .filter((x) => x.start !== null)
    .sort((a, b) => (a.start ?? 0) - (b.start ?? 0));

  for (let i = 0; i < timed.length - 1; i++) {
    const curr = timed[i];
    const next = timed[i + 1];
    if ((next.start ?? 0) < curr.end) {
      conflicts.push({
        itemId: next.item.id,
        type: "overlap",
        message: `"${next.item.title}" (${next.item.start_time}) overlaps with "${curr.item.title}" (ends ${curr.item.end_time || "later"}).`,
      });
    } else if (next.item.travel_duration_mins && (next.start ?? 0) - curr.end < next.item.travel_duration_mins) {
      conflicts.push({
        itemId: next.item.id,
        type: "travel_buffer",
        message: `Only ${(next.start ?? 0) - curr.end} min gap before "${next.item.title}", but estimated transit is ${next.item.travel_duration_mins} min.`,
      });
    }
  }

  return conflicts;
}

export interface SettlementSummary {
  fromTravellerId: string;
  fromName: string;
  toTravellerId: string;
  toName: string;
  amountInr: number;
}

export function calculateSettlements(
  expenses: Expense[],
  travellers: Traveller[],
  jpyToInrRate: number
): {
  totalInr: number;
  balances: Record<string, number>;
  settlements: SettlementSummary[];
} {
  const balances: Record<string, number> = {};
  for (const t of travellers) balances[t.id] = 0;

  let totalInr = 0;
  for (const exp of expenses) {
    const inr =
      exp.inr_equivalent ??
      (exp.currency === "INR" ? exp.amount : exp.currency === "JPY" ? exp.amount * jpyToInrRate : exp.amount);
    totalInr += inr;

    if (balances[exp.paid_by_traveller_id] !== undefined) {
      balances[exp.paid_by_traveller_id] += inr;
    }

    if (exp.splits && exp.splits.length > 0) {
      for (const s of exp.splits) {
        const shareInr =
          exp.currency === "INR" ? s.share_amount : exp.currency === "JPY" ? s.share_amount * jpyToInrRate : s.share_amount;
        if (balances[s.traveller_id] !== undefined) {
          balances[s.traveller_id] -= shareInr;
        }
      }
    } else if (exp.split_type === "individual") {
      if (balances[exp.paid_by_traveller_id] !== undefined) {
        balances[exp.paid_by_traveller_id] -= inr;
      }
    } else if (travellers.length > 0) {
      const equalShare = inr / travellers.length;
      for (const t of travellers) {
        balances[t.id] -= equalShare;
      }
    }
  }

  const debtors = travellers
    .map((t) => ({ id: t.id, name: t.display_name, bal: balances[t.id] ?? 0 }))
    .filter((x) => x.bal < -1)
    .sort((a, b) => a.bal - b.bal);

  const creditors = travellers
    .map((t) => ({ id: t.id, name: t.display_name, bal: balances[t.id] ?? 0 }))
    .filter((x) => x.bal > 1)
    .sort((a, b) => b.bal - a.bal);

  const settlements: SettlementSummary[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const owe = Math.min(-debtors[i].bal, creditors[j].bal);
    settlements.push({
      fromTravellerId: debtors[i].id,
      fromName: debtors[i].name,
      toTravellerId: creditors[j].id,
      toName: creditors[j].name,
      amountInr: Math.round(owe),
    });
    debtors[i].bal += owe;
    creditors[j].bal -= owe;
    if (Math.abs(debtors[i].bal) < 1) i++;
    if (Math.abs(creditors[j].bal) < 1) j++;
  }

  return { totalInr, balances, settlements };
}
