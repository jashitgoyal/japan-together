"use client";

import React, { useState } from "react";
import { Luggage, Plus, Trash2, CheckSquare, Square, AlertTriangle } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
} from "@/components/shared/ui-primitives";

export default function PackingPage() {
  const { state, addPackingItem, updatePackingItem, deletePackingItem } = useTrip();
  const [selectedBagId, setSelectedBagId] = useState(state.packingLists[0]?.id ?? "bag-a-1");
  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Clothing");
  const [qty, setQty] = useState("1");
  const [weightG, setWeightG] = useState("250");
  const [isShared, setIsShared] = useState(false);

  const selectedBag = state.packingLists.find((b) => b.id === selectedBagId);
  const bagItems = state.packingItems.filter((i) => i.packing_list_id === selectedBagId);
  const totalWeightKg = bagItems.reduce((s, i) => s + (i.weight_grams * i.quantity) / 1000, 0);
  const weightLimit = selectedBag?.weight_limit_kg ?? 23;
  const overLimit = totalWeightKg > weightLimit;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    addPackingItem({
      packing_list_id: selectedBagId,
      traveller_id: selectedBag?.traveller_id,
      name: itemName.trim(),
      category,
      quantity: Math.max(1, Number(qty) || 1),
      weight_grams: Math.max(0, Number(weightG) || 0),
      is_shared: isShared,
      is_packed: false,
      is_purchased: true,
    });
    setItemName("");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Luggage & Carry-On"
        title="Packing & Luggage Manager"
        subtitle="Two-traveller luggage boards, live bag weight gauges, and airline carry-on battery reminders."
      />

      <div className="p-4 rounded-md washi-band border border-[var(--border-soft)] flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-[var(--vermilion)] shrink-0 mt-0.5" />
        <div className="text-xs text-[var(--ink-muted)] leading-relaxed">
          <strong className="text-[var(--ink-black)]">Airport & Shinkansen Rules:</strong> Power banks and spare lithium batteries must travel in{" "}
          <strong>cabin carry-on</strong> baggage. Verify exact checked/cabin limits with your airline once booked.
        </div>
      </div>

      {/* Two-Traveller Boards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {state.travellers.map((trav) => {
          const travBags = state.packingLists.filter((b) => b.traveller_id === trav.id);
          return (
            <SurfaceCard key={trav.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-soft)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: trav.color_token }} />
                  <h2 className="font-serif text-xl">{trav.display_name}</h2>
                </div>
                <span className="text-xs text-[var(--ink-muted)] tnum">{travBags.length} bags</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {travBags.map((bag) => {
                  const items = state.packingItems.filter((i) => i.packing_list_id === bag.id);
                  const kg = items.reduce((s, i) => s + (i.weight_grams * i.quantity) / 1000, 0);
                  const packed = items.filter((i) => i.is_packed).length;
                  const limit = bag.weight_limit_kg ?? 23;
                  const pct = Math.min(100, Math.round((kg / limit) * 100));
                  const active = bag.id === selectedBagId;
                  return (
                    <button
                      key={bag.id}
                      onClick={() => setSelectedBagId(bag.id)}
                      className={`text-left p-3.5 rounded border transition-colors cursor-pointer ${
                        active
                          ? "bg-[var(--bg-ivory)] border-[var(--indigo-deep)] ring-1 ring-[var(--indigo-deep)]"
                          : "bg-[var(--bg-ivory)]/60 border-[var(--border-soft)] hover:border-[var(--indigo-deep)]/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <Luggage className="w-4 h-4 text-[var(--indigo-deep)]" />
                        <span className="text-[11px] tnum text-[var(--ink-muted)]">
                          {packed}/{items.length} packed
                        </span>
                      </div>
                      <div className="font-medium text-xs mt-2 truncate">{bag.bag_name}</div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-[var(--border-soft)] overflow-hidden">
                        <div
                          className={`h-full ${kg > limit ? "bg-[var(--vermilion)]" : "bg-[var(--moss)]"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] mt-1 tnum">
                        {kg.toFixed(1)} / {limit} kg
                      </div>
                    </button>
                  );
                })}
              </div>
            </SurfaceCard>
          );
        })}
      </div>

      {/* Add Item to Selected Bag */}
      <SurfaceCard className="p-5">
        <div className="flex items-center justify-between mb-3">
          <SectionLabel>Packing List — {selectedBag?.bag_name}</SectionLabel>
          <span className={`text-xs font-medium tnum ${overLimit ? "text-[var(--vermilion)]" : "text-[var(--moss)]"}`}>
            {totalWeightKg.toFixed(2)} kg / {weightLimit} kg
          </span>
        </div>
        <form onSubmit={handleAdd} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <Input
            required
            placeholder="Item name"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className="lg:col-span-2"
          />
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="Clothing">Clothing</option>
            <option value="Personal care">Personal care</option>
            <option value="Electronics">Electronics</option>
            <option value="Travel documents">Travel documents</option>
            <option value="Outdoor">Outdoor</option>
            <option value="Miscellaneous">Miscellaneous</option>
          </Select>
          <Input type="number" min={1} placeholder="Qty" value={qty} onChange={(e) => setQty(e.target.value)} />
          <Input type="number" min={0} placeholder="Weight (g)" value={weightG} onChange={(e) => setWeightG(e.target.value)} />
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs cursor-pointer">
              <input type="checkbox" checked={isShared} onChange={(e) => setIsShared(e.target.checked)} />
              Shared
            </label>
            <Button type="submit" variant="vermilion">
              <Plus className="w-4 h-4" /> Add
            </Button>
          </div>
        </form>
      </SurfaceCard>

      {/* Bag Contents */}
      <div className="space-y-2">
        {bagItems.map((item) => (
          <SurfaceCard key={item.id} className="p-3.5 flex items-center justify-between gap-3">
            <button
              onClick={() => updatePackingItem(item.id, { is_packed: !item.is_packed })}
              className="flex items-center gap-3 text-left cursor-pointer min-h-[36px]"
            >
              {item.is_packed ? (
                <CheckSquare className="w-5 h-5 text-[var(--moss)] shrink-0" />
              ) : (
                <Square className="w-5 h-5 text-[var(--ink-muted)] shrink-0" />
              )}
              <div>
                <div className={`text-sm font-medium ${item.is_packed ? "line-through text-[var(--ink-muted)]" : ""}`}>
                  {item.name} × {item.quantity}
                </div>
                <div className="text-xs text-[var(--ink-muted)] tnum">
                  {item.category} · {item.weight_grams * item.quantity}g {item.is_shared ? "· Shared" : ""}
                </div>
              </div>
            </button>

            <button
              onClick={() => deletePackingItem(item.id)}
              aria-label="Delete packing item"
              className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </SurfaceCard>
        ))}
      </div>
    </div>
  );
}
