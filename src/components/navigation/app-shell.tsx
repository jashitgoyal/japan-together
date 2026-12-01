"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Command } from "cmdk";
import { motion } from "motion/react";
import {
  LayoutDashboard,
  CalendarDays,
  Map as MapIcon,
  Train,
  FileText,
  Ticket,
  Wallet,
  Luggage,
  ShoppingBag,
  Smartphone,
  CloudSun,
  BookOpen,
  MessageSquare,
  CheckSquare,
  Settings,
  Compass,
  Search,
  Plus,
  Bell,
  Sun,
  Moon,
  Wifi,
  WifiOff,
  Menu,
  X,
  RefreshCw,
} from "lucide-react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { useTrip } from "@/features/trips/trip-context";
import { cn, calculateDaysAndNights } from "@/lib/utils";
import { Button, Input, Select } from "@/components/shared/ui-primitives";

interface NavGroup {
  label: string;
  items: { label: string; href: string; icon: React.ComponentType<{ className?: string }> }[];
}

export function AppShell({
  tripId,
  children,
}: {
  tripId: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    isOnline,
    pendingSyncCount,
    supabaseEnabled,
    theme,
    toggleTheme,
    activeActor,
    setActiveActor,
    markNotificationRead,
    dismissNotification,
    syncNow,
    addExpense,
    addNote,
    addShoppingItem,
    addPreparationTask,
  } = useTrip();

  const [searchOpen, setSearchOpen] = useState(false);
  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<"expense" | "note" | "shopping" | "task">("expense");
  const [quickTitle, setQuickTitle] = useState("");
  const [quickAmount, setQuickAmount] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        label: "Overview",
        items: [{ label: "Atlas Home", href: `/trip/${tripId}/overview`, icon: LayoutDashboard }],
      },
      {
        label: "Plan",
        items: [
          { label: "Itinerary Journal", href: `/trip/${tripId}/itinerary`, icon: CalendarDays },
          { label: "Interactive Atlas", href: `/trip/${tripId}/map`, icon: MapIcon },
          { label: "Transport & Rail", href: `/trip/${tripId}/transport`, icon: Train },
          { label: "Bookings & Wallet", href: `/trip/${tripId}/bookings`, icon: Ticket },
        ],
      },
      {
        label: "Prepare",
        items: [
          { label: "Documents & Visa", href: `/trip/${tripId}/documents`, icon: FileText },
          { label: "Packing & Bags", href: `/trip/${tripId}/packing`, icon: Luggage },
          { label: "Shopping", href: `/trip/${tripId}/shopping`, icon: ShoppingBag },
          { label: "Connectivity & Apps", href: `/trip/${tripId}/connectivity`, icon: Smartphone },
          { label: "Prep Timeline", href: `/trip/${tripId}/preparation`, icon: CheckSquare },
        ],
      },
      {
        label: "Manage",
        items: [
          { label: "Budget & Splits", href: `/trip/${tripId}/budget`, icon: Wallet },
          { label: "Notes & Decisions", href: `/trip/${tripId}/notes`, icon: MessageSquare },
          { label: "Weather & Sakura", href: `/trip/${tripId}/weather`, icon: CloudSun },
          { label: "Japan Guide", href: `/trip/${tripId}/guide`, icon: BookOpen },
        ],
      },
      {
        label: "Travel",
        items: [
          { label: "Travel Mode", href: `/trip/${tripId}/travel-mode`, icon: Compass },
          { label: "Trip Settings", href: `/trip/${tripId}/settings`, icon: Settings },
        ],
      },
    ],
    [tripId]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const unreadCount = state.notifications.filter((n) => !n.is_dismissed && !n.is_read).length;

  const { days, nights } = calculateDaysAndNights(
    state.trip.departure_date,
    state.trip.return_date,
    state.trip.target_duration_days
  );

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    if (quickAddType === "expense") {
      addExpense({
        description: quickTitle.trim(),
        category: "Food",
        amount: Number(quickAmount) || 0,
        currency: "JPY",
        paid_by_traveller_id: state.travellers[0]?.id ?? "traveller-a",
        split_type: "equal",
        expense_date: new Date().toISOString().slice(0, 10),
      });
    } else if (quickAddType === "note") {
      addNote({
        notebook: "General Japan research",
        title: quickTitle.trim(),
        content: "",
        tags: ["quick-note"],
      });
    } else if (quickAddType === "shopping") {
      addShoppingItem({
        item_name: quickTitle.trim(),
        timing: "in_japan",
        category: "Souvenirs",
        priority: "medium",
        price_estimate: Number(quickAmount) || 0,
        currency: "JPY",
        is_purchased: false,
      });
    } else if (quickAddType === "task") {
      addPreparationTask({
        title: quickTitle.trim(),
        phase_group: "Several months before",
        days_before_departure: 90,
        is_completed: false,
      });
    }
    setQuickTitle("");
    setQuickAmount("");
    setQuickAddOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[var(--bg-ivory)] text-[var(--ink-black)]">
      {/* Desktop Editorial Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[var(--border-soft)] bg-[var(--surface-paper)] z-30">
        <div className="p-5 border-b border-[var(--border-soft)]">
          <Link href={`/trip/${tripId}/overview`} className="block">
            <BrandLogo />
          </Link>
          <div className="mt-4 px-3 py-2.5 rounded washi-band border border-[var(--border-soft)]">
            <div className="text-xs font-medium truncate">{state.trip.title}</div>
            <div className="text-[11px] text-[var(--ink-muted)] mt-0.5 tnum">
              {state.trip.dates_finalised ? `${days}d / ${nights}n` : "Dates flexible"} ·{" "}
              {state.travellers.length} travellers
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Primary navigation">
          {navGroups.map((group) => (
            <div key={group.label}>
              <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-muted)]">
                {group.label}
              </div>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = pathname === item.href || pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-2.5 px-3 py-2 rounded text-[13px] transition-colors",
                        active
                          ? "bg-[var(--indigo-deep)] text-white font-medium"
                          : "text-[var(--ink-black)] hover:bg-[var(--surface-muted)]"
                      )}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3.5 border-t border-[var(--border-soft)] space-y-2 bg-[var(--surface-washi)]/60">
          <div className="flex items-center justify-between text-xs px-1">
            <span className="text-[var(--ink-muted)]">Travelling as</span>
            <select
              aria-label="Active traveller"
              value={activeActor}
              onChange={(e) => setActiveActor(e.target.value)}
              className="bg-transparent font-medium text-[var(--indigo-deep)] focus:outline-none cursor-pointer"
            >
              {state.travellers.map((t) => (
                <option key={t.id} value={t.display_name}>
                  {t.display_name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center justify-between text-[11px] px-1 text-[var(--ink-muted)]">
            <span className="inline-flex items-center gap-1.5">
              {!isOnline ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-[var(--vermilion)]" /> Offline · Saved on this device
                </>
              ) : !supabaseEnabled ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[var(--indigo-deep)]" /> Saved on this device
                </>
              ) : pendingSyncCount > 0 ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 text-[var(--vermilion)]" /> Waiting to sync
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[var(--moss)]" /> Synced
                </>
              )}
            </span>
            {supabaseEnabled && pendingSyncCount > 0 && (
              <button
                onClick={syncNow}
                className="inline-flex items-center gap-1 text-[var(--vermilion)] hover:underline cursor-pointer tnum"
              >
                <RefreshCw className="w-3 h-3" /> {pendingSyncCount}
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-20 h-14 border-b border-[var(--border-soft)] bg-[var(--surface-paper)]/90 backdrop-blur px-4 sm:px-8 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 lg:hidden">
            <BrandLogo compact />
            <span className="text-sm font-medium truncate max-w-[160px]">{state.trip.title}</span>
          </div>

          <button
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded border border-[var(--border-soft)] bg-[var(--bg-ivory)] text-xs text-[var(--ink-muted)] hover:text-[var(--ink-black)] w-72 cursor-pointer transition-colors"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search atlas, places, notes...</span>
            <kbd className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-paper)] border border-[var(--border-soft)]">
              ⌘K
            </kbd>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Global search"
              className="sm:hidden p-2 rounded hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            <Button
              variant="vermilion"
              size="sm"
              onClick={() => setQuickAddOpen(true)}
              className="hidden sm:inline-flex"
            >
              <Plus className="w-3.5 h-3.5" /> Quick add
            </Button>

            <div className="relative">
              <button
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                className="relative p-2 rounded hover:bg-[var(--surface-muted)] cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--vermilion)]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-md border border-[var(--border-soft)] bg-[var(--surface-paper)] shadow-lg p-3 z-50">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-[var(--border-soft)]">
                    <span className="text-xs font-medium text-[var(--ink-muted)]">Notifications</span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-[var(--ink-muted)] cursor-pointer"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {state.notifications.filter((n) => !n.is_dismissed).length === 0 ? (
                      <p className="text-xs text-[var(--ink-muted)] py-4 text-center">
                        All caught up.
                      </p>
                    ) : (
                      state.notifications
                        .filter((n) => !n.is_dismissed)
                        .map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "p-2.5 rounded border text-xs",
                              n.is_read
                                ? "border-[var(--border-soft)] bg-[var(--bg-ivory)]/50"
                                : "border-[var(--indigo-deep)]/30 bg-[var(--indigo-deep)]/5"
                            )}
                          >
                            <div className="font-medium">{n.title}</div>
                            <p className="text-[var(--ink-muted)] mt-0.5">{n.message}</p>
                            <div className="flex items-center gap-3 mt-2">
                              {!n.is_read && (
                                <button
                                  onClick={() => markNotificationRead(n.id)}
                                  className="text-[var(--indigo-deep)] hover:underline cursor-pointer"
                                >
                                  Mark read
                                </button>
                              )}
                              <button
                                onClick={() => dismissNotification(n.id)}
                                className="text-[var(--ink-muted)] hover:underline cursor-pointer"
                              >
                                Dismiss
                              </button>
                            </div>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>
          </div>
        </header>

        <motion.main
          key={pathname}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="flex-1 px-4 sm:px-8 py-6 pb-24 lg:pb-12 max-w-7xl w-full mx-auto"
        >
          {children}
        </motion.main>
      </div>

      {/* Mobile Floating Quick Add */}
      <button
        onClick={() => setQuickAddOpen(true)}
        aria-label="Quick add"
        className="sm:hidden fixed right-4 bottom-20 z-30 w-12 h-12 rounded-full bg-[var(--vermilion)] text-white shadow-lg flex items-center justify-center no-print"
      >
        <Plus className="w-5 h-5" />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 h-16 border-t border-[var(--border-soft)] bg-[var(--surface-paper)] flex items-center justify-around px-1 no-print"
        aria-label="Mobile navigation"
      >
        {[
          { label: "Home", href: `/trip/${tripId}/overview`, icon: LayoutDashboard },
          { label: "Journal", href: `/trip/${tripId}/itinerary`, icon: CalendarDays },
          { label: "Atlas", href: `/trip/${tripId}/map`, icon: MapIcon },
          { label: "Travel", href: `/trip/${tripId}/travel-mode`, icon: Compass },
        ].map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 rounded text-[11px] min-w-[56px]",
                active ? "text-[var(--vermilion)] font-medium" : "text-[var(--ink-muted)]"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        <button
          onClick={() => setMobileMoreOpen(true)}
          className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 text-[11px] text-[var(--ink-muted)] min-w-[56px]"
        >
          <Menu className="w-5 h-5" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Drawer */}
      {mobileMoreOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="w-72 bg-[var(--surface-paper)] h-full p-4 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[var(--border-soft)]">
              <span className="font-serif text-lg">Japan Atlas</span>
              <button onClick={() => setMobileMoreOpen(false)} aria-label="Close menu">
                <X className="w-5 h-5" />
              </button>
            </div>
            {navGroups.map((group) => (
              <div key={group.label}>
                <div className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--ink-muted)]">
                  {group.label}
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMoreOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded text-sm hover:bg-[var(--surface-muted)]"
                      >
                        <Icon className="w-4 h-4 text-[var(--indigo-deep)]" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* cmdk Command Palette (⌘K) */}
      <Command.Dialog
        open={searchOpen}
        onOpenChange={setSearchOpen}
        label="Global Trip Search"
        className="fixed inset-0 z-50 bg-black/45 flex items-start justify-center pt-20 px-4"
      >
        <div className="w-full max-w-xl rounded-md border border-[var(--border-soft)] bg-[var(--surface-paper)] shadow-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 border-b border-[var(--border-soft)]">
            <Search className="w-4 h-4 text-[var(--ink-muted)] shrink-0" />
            <Command.Input
              placeholder="Search places, itinerary, bookings, documents, notes, or jump to page..."
              className="w-full py-3.5 bg-transparent text-sm focus:outline-none text-[var(--ink-black)] placeholder:text-[var(--ink-muted)]"
            />
            <button
              onClick={() => setSearchOpen(false)}
              className="text-xs text-[var(--ink-muted)] cursor-pointer"
            >
              Esc
            </button>
          </div>
          <Command.List className="max-h-80 overflow-y-auto p-2 text-sm">
            <Command.Empty className="py-6 text-center text-xs text-[var(--ink-muted)]">
              No matching records found.
            </Command.Empty>

            <Command.Group heading="Navigation" className="text-[11px] font-medium text-[var(--ink-muted)] px-2 py-1">
              {navGroups.flatMap((g) => g.items).map((item) => (
                <Command.Item
                  key={item.href}
                  value={`Go to ${item.label}`}
                  onSelect={() => {
                    router.push(item.href);
                    setSearchOpen(false);
                  }}
                  className="px-3 py-2 rounded cursor-pointer flex items-center justify-between text-[var(--ink-black)] aria-selected:bg-[var(--surface-muted)]"
                >
                  <span>{item.label}</span>
                  <span className="text-[10px] text-[var(--ink-muted)]">Page</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Places" className="text-[11px] font-medium text-[var(--ink-muted)] px-2 py-1">
              {state.places.map((p) => (
                <Command.Item
                  key={p.id}
                  value={`${p.name} ${p.city} ${p.category}`}
                  onSelect={() => {
                    router.push(`/trip/${tripId}/map`);
                    setSearchOpen(false);
                  }}
                  className="px-3 py-2 rounded cursor-pointer flex items-center justify-between text-[var(--ink-black)] aria-selected:bg-[var(--surface-muted)]"
                >
                  <span>{p.name}</span>
                  <span className="text-[11px] text-[var(--ink-muted)]">{p.city}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Itinerary Activities" className="text-[11px] font-medium text-[var(--ink-muted)] px-2 py-1">
              {state.itineraryItems.map((i) => (
                <Command.Item
                  key={i.id}
                  value={`${i.title} ${i.category}`}
                  onSelect={() => {
                    router.push(`/trip/${tripId}/itinerary/${i.day_id}`);
                    setSearchOpen(false);
                  }}
                  className="px-3 py-2 rounded cursor-pointer flex items-center justify-between text-[var(--ink-black)] aria-selected:bg-[var(--surface-muted)]"
                >
                  <span>{i.title}</span>
                  <span className="text-[11px] text-[var(--ink-muted)]">{i.category}</span>
                </Command.Item>
              ))}
            </Command.Group>
          </Command.List>
        </div>
      </Command.Dialog>

      {/* Global Quick-Add Modal */}
      {quickAddOpen && (
        <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center px-4">
          <div className="w-full max-w-md rounded-md border border-[var(--border-soft)] bg-[var(--surface-paper)] shadow-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl">Quick Add</h2>
              <button onClick={() => setQuickAddOpen(false)} aria-label="Close" className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleQuickAddSubmit} className="space-y-3">
              <div>
                <label className="block text-xs text-[var(--ink-muted)] mb-1">Type</label>
                <Select
                  value={quickAddType}
                  onChange={(e) => setQuickAddType(e.target.value as typeof quickAddType)}
                >
                  <option value="expense">Expense (JPY)</option>
                  <option value="note">Research Note</option>
                  <option value="shopping">Shopping Item</option>
                  <option value="task">Preparation Task</option>
                </Select>
              </div>
              <div>
                <label className="block text-xs text-[var(--ink-muted)] mb-1">Title / Description</label>
                <Input
                  required
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="e.g., Ramen in Shinjuku, Universal Studios note..."
                />
              </div>
              {(quickAddType === "expense" || quickAddType === "shopping") && (
                <div>
                  <label className="block text-xs text-[var(--ink-muted)] mb-1">Amount (JPY)</label>
                  <Input
                    type="number"
                    value={quickAmount}
                    onChange={(e) => setQuickAmount(e.target.value)}
                    placeholder="e.g., 1500"
                  />
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setQuickAddOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="vermilion">
                  Save
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
