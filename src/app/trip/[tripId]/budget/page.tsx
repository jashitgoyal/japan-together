"use client";

import React, { useState, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Plus, Trash2, RefreshCw, ArrowRightLeft, X } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
} from "@/components/shared/ui-primitives";
import { formatCurrency, calculateSettlements } from "@/lib/utils";

export default function BudgetPage() {
  const { state, addExpense, deleteExpense, setExchangeRate, updateBudgetCategory } = useTrip();

  const [showAddDialog, setShowAddDialog] = useState(false);
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("Food");
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<"JPY" | "INR">("JPY");
  const [paidBy, setPaidBy] = useState(state.travellers[0]?.id ?? "traveller-a");
  const [splitType, setSplitType] = useState<"equal" | "individual" | "custom">("equal");
  const [travellerAPct, setTravellerAPct] = useState(50);
  const [city, setCity] = useState("Tokyo");

  const [manualRate, setManualRate] = useState(String(state.jpyToInrRate));
  const [fetchingRate, setFetchingRate] = useState(false);

  const { totalInr, balances, settlements } = useMemo(
    () => calculateSettlements(state.expenses, state.travellers, state.jpyToInrRate),
    [state.expenses, state.travellers, state.jpyToInrRate]
  );

  const plannedTotal = state.budgets.reduce((s, b) => s + b.planned_amount, 0);
  const confirmedBookingsInr = state.bookings
    .filter((b) => b.confirmation_status === "confirmed" || b.confirmation_status === "booked")
    .reduce((s, b) => s + (b.currency === "JPY" ? b.amount * state.jpyToInrRate : b.amount), 0);
  const remainingInr = plannedTotal - totalInr;
  const spentPct = plannedTotal > 0 ? Math.min(100, Math.round((totalInr / plannedTotal) * 100)) : 0;

  const chartData = useMemo(() => {
    return state.budgets.map((b) => {
      const actual = state.expenses
        .filter((e) => e.category === b.category)
        .reduce(
          (sum, e) =>
            sum + (e.currency === "INR" ? e.amount : e.amount * state.jpyToInrRate),
          0
        );
      return {
        category: b.category.split(" ")[0],
        Planned: b.planned_amount,
        Actual: Math.round(actual),
      };
    });
  }, [state.budgets, state.expenses, state.jpyToInrRate]);

  const handleFetchRate = async () => {
    setFetchingRate(true);
    try {
      const base = process.env.NEXT_PUBLIC_EXCHANGE_RATE_API_URL || "https://api.frankfurter.app";
      const res = await fetch(`${base}/latest?from=JPY&to=INR`);
      if (res.ok) {
        const data = await res.json();
        const rate = data.rates?.INR;
        if (rate) {
          setExchangeRate(rate, "Live rate (Frankfurter / ECB)", false);
          setManualRate(String(rate));
        }
      }
    } finally {
      setFetchingRate(false);
    }
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmt = Number(amount);
    if (!desc.trim() || !numAmt) return;

    const splits =
      splitType === "custom" && state.travellers.length >= 2
        ? [
            {
              traveller_id: state.travellers[0].id,
              share_amount: (numAmt * travellerAPct) / 100,
              is_settled: false,
            },
            {
              traveller_id: state.travellers[1].id,
              share_amount: (numAmt * (100 - travellerAPct)) / 100,
              is_settled: false,
            },
          ]
        : undefined;

    addExpense({
      description: desc.trim(),
      category,
      amount: numAmt,
      currency,
      paid_by_traveller_id: paidBy,
      split_type: splitType,
      splits,
      expense_date: new Date().toISOString().slice(0, 10),
      city,
    });
    setDesc("");
    setAmount("");
    setShowAddDialog(false);
  };

  const previewInr =
    (Number(amount) || 0) * (currency === "JPY" ? state.jpyToInrRate : 1);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Financial Travel Ledger"
        title="Budget & Expense Splitting"
        subtitle="Integrated INR/JPY ledger tracking planned estimates, confirmed bookings, actual expenses, and settlements."
        actions={
          <Button variant="vermilion" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4" /> Add Expense
          </Button>
        }
      />

      {/* Integrated Financial Ledger Header (Directly on canvas, not 4 isolated KPI cards) */}
      <section className="py-5 border-y border-[var(--border-soft)] space-y-5 tnum">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <SectionLabel>Planned Combined Budget</SectionLabel>
            <div className="font-serif text-4xl mt-1">{formatCurrency(plannedTotal, "INR")}</div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              {formatCurrency(plannedTotal / Math.max(1, state.travellers.length), "INR")} per traveller (Estimate)
            </div>
          </div>
          <div className="sm:border-l sm:border-[var(--border-soft)] sm:pl-6">
            <SectionLabel>Actual Expenditure</SectionLabel>
            <div className="font-serif text-3xl mt-1 text-[var(--vermilion)]">
              {formatCurrency(totalInr, "INR")}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">
              {state.expenses.length} logged · Bookings: {formatCurrency(confirmedBookingsInr, "INR")}
            </div>
          </div>
          <div className="sm:border-l sm:border-[var(--border-soft)] sm:pl-6">
            <SectionLabel>Remaining Balance</SectionLabel>
            <div className="font-serif text-3xl mt-1 text-[var(--moss)]">
              {formatCurrency(remainingInr, "INR")}
            </div>
            <div className="text-xs text-[var(--ink-muted)] mt-1">{spentPct}% utilised</div>
          </div>
          <div className="sm:border-l sm:border-[var(--border-soft)] sm:pl-6 space-y-1.5">
            <div className="flex items-center justify-between">
              <SectionLabel>1 JPY → INR</SectionLabel>
              <button
                onClick={handleFetchRate}
                disabled={fetchingRate}
                className="text-xs text-[var(--indigo-deep)] inline-flex items-center gap-1 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Fetch live
              </button>
            </div>
            <div className="flex gap-1.5">
              <Input
                type="number"
                step="0.001"
                value={manualRate}
                onChange={(e) => setManualRate(e.target.value)}
                className="py-1 text-xs min-h-[34px]"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setExchangeRate(Number(manualRate) || 0.56, "Manually entered rate", true)
                }
              >
                Set
              </Button>
            </div>
            <div className="text-[11px] text-[var(--ink-muted)]">
              {state.jpyToInrManual ? "Manually entered rate" : state.jpyToInrSource}
            </div>
          </div>
        </div>
      </section>

      {/* Spending Breakdown + Who Owes Whom */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          <SectionLabel>Planned vs Actual by Category (INR)</SectionLabel>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="Planned" fill="#263957" radius={[3, 3, 0, 0]} />
                <Bar dataKey="Actual" fill="#D94B35" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <aside className="lg:col-span-4 p-5 rounded-md washi-band border border-[var(--border-soft)] space-y-3 tnum">
          <div className="flex items-center justify-between">
            <SectionLabel>Who Owes Whom</SectionLabel>
            <ArrowRightLeft className="w-4 h-4 text-[var(--indigo-deep)]" />
          </div>
          {settlements.length === 0 ? (
            <p className="text-xs text-[var(--ink-muted)] py-3">All balances are settled.</p>
          ) : (
            <div className="space-y-2">
              {settlements.map((s, idx) => (
                <div key={idx} className="p-3 rounded bg-[var(--surface-paper)] border border-[var(--border-soft)] text-xs">
                  <strong>{s.fromName}</strong> owes <strong>{s.toName}</strong>{" "}
                  <span className="font-semibold text-[var(--vermilion)]">
                    {formatCurrency(s.amountInr, "INR")}
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="pt-2 border-t border-[var(--border-soft)] space-y-1 text-xs">
            {state.travellers.map((t) => (
              <div key={t.id} className="flex justify-between">
                <span>{t.display_name} net</span>
                <span className="font-medium">{formatCurrency(balances[t.id] ?? 0, "INR")}</span>
              </div>
            ))}
          </div>
        </aside>
      </div>

      {/* Category Table & Chronological Expense Ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="space-y-3">
          <SectionLabel>Editable Planned Categories (INR)</SectionLabel>
          <div className="divide-y divide-[var(--border-soft)] border-t border-b border-[var(--border-soft)] tnum">
            {state.budgets.map((b) => (
              <div key={b.id} className="py-2 flex items-center justify-between gap-3 text-xs">
                <span>{b.category}</span>
                <Input
                  type="number"
                  value={b.planned_amount}
                  onChange={(e) => updateBudgetCategory(b.category, Number(e.target.value) || 0)}
                  className="w-32 py-1 text-right min-h-[32px]"
                />
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-3">
          <SectionLabel>Chronological Expense Ledger</SectionLabel>
          {state.expenses.length === 0 ? (
            <p className="py-6 text-xs text-[var(--ink-muted)] border-y border-[var(--border-soft)]">
              No actual expenses recorded yet. Click Add Expense above to log a purchase.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-soft)] border-t border-b border-[var(--border-soft)] max-h-96 overflow-y-auto tnum">
              {state.expenses.map((e) => {
                const payer = state.travellers.find((t) => t.id === e.paid_by_traveller_id)?.display_name ?? "Traveller";
                return (
                  <div key={e.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-medium text-sm">{e.description}</div>
                      <div className="text-[var(--ink-muted)]">
                        {e.expense_date} · {e.category} · Paid by {payer} ({e.split_type})
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <span className="font-medium">{formatCurrency(e.amount, e.currency)}</span>
                      <button
                        onClick={() => deleteExpense(e.id)}
                        aria-label="Delete expense"
                        className="text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Add Expense Dialog */}
      {showAddDialog && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <SurfaceCard className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">Add Expense</h2>
              <button onClick={() => setShowAddDialog(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAddExpense} className="space-y-3">
              <Input
                required
                placeholder="Description (e.g., Shinkansen tickets)"
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
              />
              <div className="grid grid-cols-3 gap-2">
                <Input
                  required
                  type="number"
                  placeholder="Amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="col-span-2"
                />
                <Select value={currency} onChange={(e) => setCurrency(e.target.value as "JPY" | "INR")}>
                  <option value="JPY">JPY</option>
                  <option value="INR">INR</option>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Select value={category} onChange={(e) => setCategory(e.target.value)}>
                  {state.budgets.map((b) => (
                    <option key={b.id} value={b.category}>
                      {b.category}
                    </option>
                  ))}
                </Select>
                <Select value={city} onChange={(e) => setCity(e.target.value)}>
                  <option value="Tokyo">Tokyo</option>
                  <option value="Kyoto">Kyoto</option>
                  <option value="Osaka">Osaka</option>
                  <option value="Nara">Nara</option>
                  <option value="India / Pre-trip">India / Pre-trip</option>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
                  {state.travellers.map((t) => (
                    <option key={t.id} value={t.id}>
                      Paid by {t.display_name}
                    </option>
                  ))}
                </Select>
                <Select value={splitType} onChange={(e) => setSplitType(e.target.value as typeof splitType)}>
                  <option value="equal">50/50 Split</option>
                  <option value="custom">Custom % Split</option>
                  <option value="individual">Individual Expense</option>
                </Select>
              </div>

              {splitType === "custom" && (
                <div className="p-3 rounded bg-[var(--bg-ivory)] border border-[var(--border-soft)] flex items-center gap-3 text-xs tnum">
                  <span>{travellerAPct}%</span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={5}
                    value={travellerAPct}
                    onChange={(e) => setTravellerAPct(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span>{100 - travellerAPct}%</span>
                </div>
              )}

              {previewInr > 0 && (
                <div className="text-xs text-[var(--ink-muted)] tnum">
                  Approx. INR value: <strong className="text-[var(--ink-black)]">{formatCurrency(previewInr, "INR")}</strong>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Save Expense
                </Button>
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
