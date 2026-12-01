"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Plus, Trash2, CheckCircle2, MapPin, X } from "lucide-react";
import { useTrip } from "@/features/trips/trip-context";
import {
  PageHeader,
  SurfaceCard,
  SectionLabel,
  Button,
  Input,
  Select,
} from "@/components/shared/ui-primitives";
import { formatCurrency } from "@/lib/utils";

export default function ShoppingPage() {
  const params = useParams<{ tripId: string }>();
  const tripId = params.tripId;
  const { state, addShoppingItem, updateShoppingItem, deleteShoppingItem } = useTrip();

  const [activeStage, setActiveStage] = useState<"before_japan" | "in_japan">("in_japan");
  const [showAddDrawer, setShowAddDrawer] = useState(false);

  const [itemName, setItemName] = useState("");
  const [category, setCategory] = useState("Gaming products");
  const [price, setPrice] = useState("");
  const [shopName, setShopName] = useState("");

  const items = state.shoppingItems.filter((s) => s.timing === activeStage);
  const currency = activeStage === "before_japan" ? "INR" : "JPY";
  const totalEst = items.reduce((s, i) => s + (i.price_estimate || 0), 0);
  const pendingCount = items.filter((i) => !i.is_purchased).length;
  const purchasedCount = items.filter((i) => i.is_purchased).length;

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;
    addShoppingItem({
      item_name: itemName.trim(),
      timing: activeStage,
      category,
      priority: "medium",
      price_estimate: Number(price) || 0,
      currency,
      shop_name: shopName.trim() || undefined,
      is_purchased: false,
    });
    setItemName("");
    setPrice("");
    setShopName("");
    setShowAddDrawer(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Purchasing Tracker"
        title="Shopping & Purchases"
        subtitle="Separate pre-departure essentials in India from stores and wishlists in Japan."
        actions={
          <Button variant="vermilion" onClick={() => setShowAddDrawer(true)}>
            <Plus className="w-4 h-4" /> Add item
          </Button>
        }
      />

      {/* Two-State Switch + Summary Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-soft)]">
        <div className="inline-flex rounded-md border border-[var(--border-soft)] bg-[var(--surface-paper)] p-1">
          <button
            onClick={() => setActiveStage("before_japan")}
            className={`px-4 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              activeStage === "before_japan"
                ? "bg-[var(--indigo-deep)] text-white"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-black)]"
            }`}
          >
            Before departure · India
          </button>
          <button
            onClick={() => setActiveStage("in_japan")}
            className={`px-4 py-1.5 rounded text-xs font-medium transition-colors cursor-pointer ${
              activeStage === "in_japan"
                ? "bg-[var(--indigo-deep)] text-white"
                : "text-[var(--ink-muted)] hover:text-[var(--ink-black)]"
            }`}
          >
            During trip · Japan
          </button>
        </div>

        <div className="flex items-center gap-5 text-xs tnum">
          <span>
            Est. Total: <strong className="font-serif text-lg">{formatCurrency(totalEst, currency)}</strong>
          </span>
          <span className="text-[var(--ink-muted)]">{pendingCount} pending</span>
          <span className="text-[var(--moss)]">{purchasedCount} purchased</span>
        </div>
      </div>

      {/* Ruled Shopping List */}
      <div className="divide-y divide-[var(--border-soft)] border-b border-[var(--border-soft)]">
        {items.length === 0 ? (
          <p className="py-10 text-center text-sm text-[var(--ink-muted)]">
            No items in this list yet. Click Add item above.
          </p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="py-3.5 flex items-center justify-between gap-3 px-2 hover:bg-[var(--surface-washi)]/50 rounded">
              <button
                onClick={() => updateShoppingItem(item.id, { is_purchased: !item.is_purchased })}
                className="flex items-center gap-3 text-left cursor-pointer min-w-0"
              >
                <CheckCircle2
                  className={
                    item.is_purchased
                      ? "w-5 h-5 text-[var(--moss)] shrink-0"
                      : "w-5 h-5 text-[var(--border-soft)] shrink-0"
                  }
                />
                <div className="min-w-0">
                  <div className={`text-sm font-medium truncate ${item.is_purchased ? "line-through text-[var(--ink-muted)]" : ""}`}>
                    {item.item_name}
                  </div>
                  <div className="text-xs text-[var(--ink-muted)] flex items-center gap-2">
                    <span>{item.category}</span>
                    {item.shop_name && <span>· {item.shop_name}</span>}
                    {item.place_id && (
                      <Link
                        href={`/trip/${tripId}/map`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-[var(--indigo-deep)] inline-flex items-center gap-0.5 underline"
                      >
                        <MapPin className="w-3 h-3" /> Open map
                      </Link>
                    )}
                  </div>
                </div>
              </button>
              <div className="flex items-center gap-3 tnum shrink-0">
                {item.price_estimate > 0 && (
                  <span className="text-sm font-medium">{formatCurrency(item.price_estimate, item.currency)}</span>
                )}
                <button
                  onClick={() => deleteShoppingItem(item.id)}
                  aria-label="Delete shopping item"
                  className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--vermilion)] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Item Drawer */}
      {showAddDrawer && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <SurfaceCard className="w-full max-w-md p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl">
                Add Item ({activeStage === "before_japan" ? "India" : "Japan"})
              </h2>
              <button onClick={() => setShowAddDrawer(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="space-y-3">
              <Input
                required
                placeholder="Item name"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
              />
              <Input
                placeholder="Category (e.g., Stationery, Electronics)"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
              <Input
                placeholder="Store or district (optional)"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
              />
              <Input
                type="number"
                placeholder={`Estimated price (${currency})`}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowAddDrawer(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Save Item
                </Button>
              </div>
            </form>
          </SurfaceCard>
        </div>
      )}
    </div>
  );
}
