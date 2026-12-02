"use client";

import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import { toast } from "sonner";
import type {
  TripWorkspaceState,
  Trip,
  Traveller,
  Place,
  TripDay,
  ItineraryItem,
  TransportLeg,
  DocumentChecklistItem,
  Booking,
  Expense,
  PackingList,
  PackingItem,
  ShoppingItem,
  ConnectivityPlan,
  AppInstallationItem,
  NoteItem,
  DiscussionComment,
  DecisionItem,
  PreparationTask,
  ActivityLog,
} from "@/types/trip";
import { createInitialWorkspaceState, DEFAULT_TRIP_ID } from "@/lib/seed-data";
import {
  loadWorkspaceOffline,
  saveWorkspaceOffline,
  enqueueOfflineMutation,
  getQueuedMutations,
  clearQueuedMutations,
} from "@/lib/offline/indexeddb";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

interface TripContextValue {
  state: TripWorkspaceState;
  isLoaded: boolean;
  isOnline: boolean;
  pendingSyncCount: number;
  supabaseEnabled: boolean;
  theme: "light" | "dark";
  toggleTheme: () => void;
  activeActor: string;
  setActiveActor: (name: string) => void;
  updateTrip: (patch: Partial<Trip>) => void;
  updateTraveller: (id: string, patch: Partial<Traveller>) => void;
  addPlace: (place: Omit<Place, "id" | "trip_id">) => Place;
  updatePlace: (id: string, patch: Partial<Place>) => void;
  deletePlace: (id: string) => void;
  addDay: (day: Omit<TripDay, "id" | "trip_id">) => TripDay;
  updateDay: (id: string, patch: Partial<TripDay>) => void;
  duplicateDay: (dayId: string) => void;
  addItineraryItem: (item: Omit<ItineraryItem, "id" | "trip_id">) => ItineraryItem;
  updateItineraryItem: (id: string, patch: Partial<ItineraryItem>) => void;
  deleteItineraryItem: (id: string) => void;
  reorderDayItems: (dayId: string, orderedIds: string[]) => void;
  moveItemToDay: (itemId: string, targetDayId: string) => void;
  addTransportLeg: (leg: Omit<TransportLeg, "id" | "trip_id">) => void;
  updateTransportLeg: (id: string, patch: Partial<TransportLeg>) => void;
  deleteTransportLeg: (id: string) => void;
  addDocumentItem: (doc: Omit<DocumentChecklistItem, "id" | "trip_id" | "updated_at">) => void;
  updateDocumentItem: (id: string, patch: Partial<DocumentChecklistItem>) => void;
  deleteDocumentItem: (id: string) => void;
  addBooking: (booking: Omit<Booking, "id" | "trip_id">) => Booking;
  updateBooking: (id: string, patch: Partial<Booking>) => void;
  deleteBooking: (id: string) => void;
  updateBudgetCategory: (category: string, plannedAmount: number) => void;
  addExpense: (expense: Omit<Expense, "id" | "trip_id">) => void;
  deleteExpense: (id: string) => void;
  setExchangeRate: (rate: number, source: string, isManual: boolean) => void;
  addPackingList: (list: Omit<PackingList, "id" | "trip_id">) => void;
  addPackingItem: (item: Omit<PackingItem, "id" | "trip_id">) => void;
  updatePackingItem: (id: string, patch: Partial<PackingItem>) => void;
  deletePackingItem: (id: string) => void;
  addShoppingItem: (item: Omit<ShoppingItem, "id" | "trip_id">) => void;
  updateShoppingItem: (id: string, patch: Partial<ShoppingItem>) => void;
  deleteShoppingItem: (id: string) => void;
  addConnectivityPlan: (plan: Omit<ConnectivityPlan, "id" | "trip_id">) => void;
  updateConnectivityPlan: (id: string, patch: Partial<ConnectivityPlan>) => void;
  updateAppProgress: (appId: string, travellerId: string, status: AppInstallationItem["traveller_progress"][string]) => void;
  addAppItem: (app: Omit<AppInstallationItem, "id" | "trip_id">) => void;
  addNote: (note: Omit<NoteItem, "id" | "trip_id" | "updated_at">) => void;
  updateNote: (id: string, patch: Partial<NoteItem>) => void;
  deleteNote: (id: string) => void;
  addComment: (body: string, linkedLabel?: string) => void;
  addDecision: (decision: Omit<DecisionItem, "id" | "trip_id">) => void;
  updateDecision: (id: string, patch: Partial<DecisionItem>) => void;
  addPreparationTask: (task: Omit<PreparationTask, "id" | "trip_id">) => void;
  updatePreparationTask: (id: string, patch: Partial<PreparationTask>) => void;
  deletePreparationTask: (id: string) => void;
  markNotificationRead: (id: string) => void;
  dismissNotification: (id: string) => void;
  syncNow: () => Promise<void>;
  resetWorkspace: () => void;
}

const TripContext = createContext<TripContextValue | null>(null);

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function TripProvider({
  tripId = DEFAULT_TRIP_ID,
  children,
}: {
  tripId?: string;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<TripWorkspaceState>(() => createInitialWorkspaceState(tripId));
  const [isLoaded, setIsLoaded] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [pendingSyncCount, setPendingSyncCount] = useState(0);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [activeActor, setActiveActorState] = useState("Traveller A");
  const supabaseEnabled = isSupabaseConfigured();
  const clientIdRef = useRef<string>("");
  if (!clientIdRef.current) {
    clientIdRef.current = makeId("client");
  }
  const channelRef = useRef<ReturnType<NonNullable<ReturnType<typeof createClient>>["channel"]> | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingSaveStateRef = useRef<TripWorkspaceState | null>(null);
  const shouldSyncRef = useRef(false);

  const setActiveActor = useCallback(
    (name: string) => {
      setActiveActorState(name);
      if (typeof window !== "undefined") {
        localStorage.setItem(`jt-actor-${tripId}`, name);
      }
    },
    [tripId]
  );

  const pushWorkspaceToServer = useCallback(
    async (nextState: TripWorkspaceState, keepalive = false) => {
      if (!supabaseEnabled) return false;
      try {
        const res = await fetch(`/api/trips/${encodeURIComponent(tripId)}/workspace`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ state: nextState }),
          keepalive,
        });
        return res.ok;
      } catch {
        return false;
      }
    },
    [supabaseEnabled, tripId]
  );

  const fetchWorkspaceFromServer = useCallback(async () => {
    if (!supabaseEnabled) return null;
    try {
      const res = await fetch(`/api/trips/${encodeURIComponent(tripId)}/workspace`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { state?: TripWorkspaceState };
        if (data?.state && typeof data.state === "object" && "trip" in data.state) {
          return data.state;
        }
      }
      if (res.status === 404) {
        return "not_found" as const;
      }
      return null;
    } catch {
      return null;
    }
  }, [supabaseEnabled, tripId]);

  const scheduleServerSync = useCallback(
    (nextState: TripWorkspaceState) => {
      if (!supabaseEnabled || !isOnline) return;

      // Broadcast immediately to any connected collaborators in real time
      if (channelRef.current) {
        channelRef.current.send({
          type: "broadcast",
          event: "workspace_update",
          payload: { state: nextState, senderId: clientIdRef.current },
        });
      }

      // Debounce persistence to Supabase Postgres
      pendingSaveStateRef.current = nextState;
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        const toSave = pendingSaveStateRef.current;
        pendingSaveStateRef.current = null;
        saveTimerRef.current = null;
        if (toSave) {
          void pushWorkspaceToServer(toSave);
        }
      }, 350);
    },
    [supabaseEnabled, isOnline, pushWorkspaceToServer]
  );

  // Load initial workspace from IndexedDB (fast local cache) and then Supabase (shared source of truth)
  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const cached = await loadWorkspaceOffline(tripId);
      const queue = await getQueuedMutations();
      let initialState = cached ?? createInitialWorkspaceState(tripId);

      if (mounted && cached) {
        setState(cached);
      }

      if (typeof window !== "undefined") {
        const savedActor = localStorage.getItem(`jt-actor-${tripId}`);
        if (savedActor && initialState.travellers.some((t) => t.display_name === savedActor)) {
          setActiveActorState(savedActor);
        } else if (initialState.travellers[0]?.display_name) {
          setActiveActorState(initialState.travellers[0].display_name);
        }
      }

      if (supabaseEnabled && (typeof navigator === "undefined" || navigator.onLine)) {
        const remote = await fetchWorkspaceFromServer();
        if (mounted && remote && remote !== "not_found") {
          initialState = remote;
          setState(remote);
          await saveWorkspaceOffline(tripId, remote);
          const savedActor = typeof window !== "undefined" ? localStorage.getItem(`jt-actor-${tripId}`) : null;
          if (savedActor && remote.travellers.some((t) => t.display_name === savedActor)) {
            setActiveActorState(savedActor);
          } else if (remote.travellers[0]?.display_name) {
            setActiveActorState(remote.travellers[0].display_name);
          }
        } else if (mounted && remote === "not_found" && cached) {
          // Seed server with existing local workspace if this trip hasn't been saved remotely yet
          void pushWorkspaceToServer(cached);
        }
      }

      if (mounted) {
        setPendingSyncCount(queue.length);
        setIsLoaded(true);
      }
      const savedTheme = typeof window !== "undefined" ? localStorage.getItem("jt-theme") : null;
      if (savedTheme === "dark") {
        setTheme("dark");
        document.documentElement.classList.add("dark");
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, [tripId, supabaseEnabled, fetchWorkspaceFromServer, pushWorkspaceToServer]);

  // Monitor online/offline status & flush pending saves on pagehide
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const onOnline = () => {
      setIsOnline(true);
      if (pendingSaveStateRef.current) {
        void pushWorkspaceToServer(pendingSaveStateRef.current);
        pendingSaveStateRef.current = null;
      }
    };
    const onOffline = () => setIsOnline(false);
    const onPageHide = () => {
      if (pendingSaveStateRef.current) {
        if (saveTimerRef.current) {
          clearTimeout(saveTimerRef.current);
          saveTimerRef.current = null;
        }
        void pushWorkspaceToServer(pendingSaveStateRef.current, true);
        pendingSaveStateRef.current = null;
      }
    };
    const onVisibilityChange = async () => {
      if (document.visibilityState === "visible" && navigator.onLine && supabaseEnabled && !pendingSaveStateRef.current) {
        const remote = await fetchWorkspaceFromServer();
        if (remote && remote !== "not_found") {
          setState(remote);
          void saveWorkspaceOffline(tripId, remote);
        }
      }
    };
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    window.addEventListener("pagehide", onPageHide);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("pagehide", onPageHide);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [supabaseEnabled, tripId, fetchWorkspaceFromServer, pushWorkspaceToServer]);

  // Persist every state change to IndexedDB & sync to Supabase when local mutation occurred
  useEffect(() => {
    if (!isLoaded) return;
    saveWorkspaceOffline(tripId, state);
    if (shouldSyncRef.current) {
      shouldSyncRef.current = false;
      scheduleServerSync(state);
    }
  }, [state, isLoaded, tripId, scheduleServerSync]);

  // Keep activeActor valid if travellers are renamed remotely
  useEffect(() => {
    if (!state.travellers.length) return;
    if (!state.travellers.some((t) => t.display_name === activeActor)) {
      setActiveActor(state.travellers[0].display_name);
    }
  }, [state.travellers, activeActor, setActiveActor]);

  // Supabase Realtime subscription when configured
  useEffect(() => {
    if (!supabaseEnabled) return;
    const supabase = createClient();
    if (!supabase) return;
    const channel = supabase
      .channel(`trip-${tripId}`)
      .on("broadcast", { event: "workspace_update" }, ({ payload }) => {
        if (
          payload &&
          typeof payload === "object" &&
          "state" in payload &&
          (payload as { senderId?: string }).senderId !== clientIdRef.current
        ) {
          const incoming = (payload as { state: TripWorkspaceState }).state;
          if (incoming && typeof incoming === "object" && "trip" in incoming) {
            setState(incoming);
            void saveWorkspaceOffline(tripId, incoming);
          }
        }
      })
      .subscribe();

    channelRef.current = channel;

    return () => {
      channelRef.current = null;
      supabase.removeChannel(channel);
    };
  }, [supabaseEnabled, tripId]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === "light" ? "dark" : "light";
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", next === "dark");
        localStorage.setItem("jt-theme", next);
      }
      return next;
    });
  }, []);

  const commit = useCallback(
    (
      updater: (prev: TripWorkspaceState) => TripWorkspaceState,
      logEntry?: Omit<ActivityLog, "id" | "created_at" | "actor_name">
    ) => {
      setState((prev) => {
        const next = updater(prev);
        const now = new Date().toISOString();
        const logs = logEntry
          ? [
              {
                id: makeId("log"),
                actor_name: activeActor,
                created_at: now,
                ...logEntry,
              },
              ...next.activityLogs.slice(0, 49),
            ]
          : next.activityLogs;
        const updated: TripWorkspaceState = {
          ...next,
          activityLogs: logs,
          lastSyncedAt: isOnline ? now : prev.lastSyncedAt,
        };
        if (!isOnline) {
          enqueueOfflineMutation({
            id: makeId("mut"),
            timestamp: now,
            entityType: logEntry?.entity_type ?? "Workspace",
            action: logEntry?.action ?? "Updated",
            payload: logEntry?.entity_title ?? "",
          }).then(() => setPendingSyncCount((c) => c + 1));
          toast.info(`Saved offline: ${logEntry?.entity_title ?? "Workspace"}`);
        } else {
          shouldSyncRef.current = true;
          if (logEntry?.entity_title) {
            toast.success(`${logEntry.action}: ${logEntry.entity_title}`);
          }
        }
        return updated;
      });
    },
    [activeActor, isOnline]
  );

  const syncNow = useCallback(async () => {
    if (!isOnline) return;
    await clearQueuedMutations();
    setPendingSyncCount(0);
    const syncedState = { ...state, lastSyncedAt: new Date().toISOString() };
    setState(syncedState);
    await pushWorkspaceToServer(syncedState);
    toast.success("Synced with cloud");
  }, [isOnline, pushWorkspaceToServer, state]);

  const updateTrip = useCallback(
    (patch: Partial<Trip>) =>
      commit(
        (prev) => ({ ...prev, trip: { ...prev.trip, ...patch } }),
        { action: "Updated", entity_type: "Trip", entity_title: patch.title ?? "Trip configuration" }
      ),
    [commit]
  );

  const updateTraveller = useCallback(
    (id: string, patch: Partial<Traveller>) => {
      const existing = state.travellers.find((t) => t.id === id);
      if (existing && patch.display_name && existing.display_name === activeActor) {
        setActiveActor(patch.display_name);
      }
      commit(
        (prev) => ({
          ...prev,
          travellers: prev.travellers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }),
        { action: "Updated", entity_type: "Traveller", entity_title: patch.display_name ?? "Traveller profile" }
      );
    },
    [activeActor, commit, setActiveActor, state.travellers]
  );

  const addPlace = useCallback(
    (place: Omit<Place, "id" | "trip_id">): Place => {
      const created: Place = { ...place, id: makeId("place"), trip_id: tripId };
      commit(
        (prev) => ({ ...prev, places: [created, ...prev.places] }),
        { action: "Added", entity_type: "Place", entity_title: created.name }
      );
      return created;
    },
    [commit, tripId]
  );

  const updatePlace = useCallback(
    (id: string, patch: Partial<Place>) =>
      commit((prev) => ({
        ...prev,
        places: prev.places.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),
    [commit]
  );

  const deletePlace = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        places: prev.places.filter((p) => p.id !== id),
      })),
    [commit]
  );

  const addDay = useCallback(
    (day: Omit<TripDay, "id" | "trip_id">): TripDay => {
      const created: TripDay = { ...day, id: makeId("day"), trip_id: tripId };
      commit(
        (prev) => ({ ...prev, days: [...prev.days, created] }),
        { action: "Added", entity_type: "Day", entity_title: `Day ${created.day_number}: ${created.title}` }
      );
      return created;
    },
    [commit, tripId]
  );

  const updateDay = useCallback(
    (id: string, patch: Partial<TripDay>) =>
      commit((prev) => ({
        ...prev,
        days: prev.days.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      })),
    [commit]
  );

  const duplicateDay = useCallback(
    (dayId: string) =>
      commit((prev) => {
        const source = prev.days.find((d) => d.id === dayId);
        if (!source) return prev;
        const newDayId = makeId("day");
        const nextNum = prev.days.length + 1;
        const clonedDay: TripDay = {
          ...source,
          id: newDayId,
          day_number: nextNum,
          title: `${source.title} (Copy)`,
          is_completed: false,
        };
        const clonedItems = prev.itineraryItems
          .filter((i) => i.day_id === dayId)
          .map((i) => ({ ...i, id: makeId("item"), day_id: newDayId, status: "planned" as const }));
        return {
          ...prev,
          days: [...prev.days, clonedDay],
          itineraryItems: [...prev.itineraryItems, ...clonedItems],
        };
      }, { action: "Duplicated", entity_type: "Day", entity_title: "Itinerary day" }),
    [commit]
  );

  const addItineraryItem = useCallback(
    (item: Omit<ItineraryItem, "id" | "trip_id">): ItineraryItem => {
      const created: ItineraryItem = { ...item, id: makeId("item"), trip_id: tripId };
      commit(
        (prev) => ({ ...prev, itineraryItems: [...prev.itineraryItems, created] }),
        { action: "Added", entity_type: "Activity", entity_title: created.title }
      );
      return created;
    },
    [commit, tripId]
  );

  const updateItineraryItem = useCallback(
    (id: string, patch: Partial<ItineraryItem>) =>
      commit((prev) => ({
        ...prev,
        itineraryItems: prev.itineraryItems.map((i) => (i.id === id ? { ...i, ...patch } : i)),
      })),
    [commit]
  );

  const deleteItineraryItem = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        itineraryItems: prev.itineraryItems.filter((i) => i.id !== id),
      })),
    [commit]
  );

  const reorderDayItems = useCallback(
    (dayId: string, orderedIds: string[]) =>
      commit((prev) => ({
        ...prev,
        itineraryItems: prev.itineraryItems.map((item) => {
          if (item.day_id !== dayId) return item;
          const idx = orderedIds.indexOf(item.id);
          return idx === -1 ? item : { ...item, sort_order: idx };
        }),
      })),
    [commit]
  );

  const moveItemToDay = useCallback(
    (itemId: string, targetDayId: string) =>
      commit(
        (prev) => ({
          ...prev,
          itineraryItems: prev.itineraryItems.map((i) =>
            i.id === itemId ? { ...i, day_id: targetDayId } : i
          ),
        }),
        { action: "Moved", entity_type: "Activity", entity_title: "Rescheduled activity" }
      ),
    [commit]
  );

  const addTransportLeg = useCallback(
    (leg: Omit<TransportLeg, "id" | "trip_id">) =>
      commit(
        (prev) => ({
          ...prev,
          transportLegs: [...prev.transportLegs, { ...leg, id: makeId("leg"), trip_id: tripId }],
        }),
        { action: "Added", entity_type: "Transport", entity_title: `${leg.from_location} → ${leg.to_location}` }
      ),
    [commit, tripId]
  );

  const updateTransportLeg = useCallback(
    (id: string, patch: Partial<TransportLeg>) =>
      commit((prev) => ({
        ...prev,
        transportLegs: prev.transportLegs.map((l) => (l.id === id ? { ...l, ...patch } : l)),
      })),
    [commit]
  );

  const deleteTransportLeg = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        transportLegs: prev.transportLegs.filter((l) => l.id !== id),
      })),
    [commit]
  );

  const addDocumentItem = useCallback(
    (doc: Omit<DocumentChecklistItem, "id" | "trip_id" | "updated_at">) =>
      commit(
        (prev) => ({
          ...prev,
          documents: [
            ...prev.documents,
            { ...doc, id: makeId("doc"), trip_id: tripId, updated_at: new Date().toISOString() },
          ],
        }),
        { action: "Added", entity_type: "Document", entity_title: doc.title }
      ),
    [commit, tripId]
  );

  const updateDocumentItem = useCallback(
    (id: string, patch: Partial<DocumentChecklistItem>) =>
      commit(
        (prev) => ({
          ...prev,
          documents: prev.documents.map((d) =>
            d.id === id ? { ...d, ...patch, updated_at: new Date().toISOString() } : d
          ),
        }),
        { action: "Updated", entity_type: "Document", entity_title: "Document status" }
      ),
    [commit]
  );

  const deleteDocumentItem = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
      })),
    [commit]
  );

  const addBooking = useCallback(
    (booking: Omit<Booking, "id" | "trip_id">): Booking => {
      const created: Booking = { ...booking, id: makeId("bkg"), trip_id: tripId };
      commit(
        (prev) => ({ ...prev, bookings: [created, ...prev.bookings] }),
        { action: "Added", entity_type: "Booking", entity_title: created.title }
      );
      return created;
    },
    [commit, tripId]
  );

  const updateBooking = useCallback(
    (id: string, patch: Partial<Booking>) =>
      commit((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)),
      })),
    [commit]
  );

  const deleteBooking = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        bookings: prev.bookings.filter((b) => b.id !== id),
      })),
    [commit]
  );

  const updateBudgetCategory = useCallback(
    (category: string, plannedAmount: number) =>
      commit((prev) => {
        const exists = prev.budgets.some((b) => b.category === category);
        return {
          ...prev,
          budgets: exists
            ? prev.budgets.map((b) => (b.category === category ? { ...b, planned_amount: plannedAmount } : b))
            : [...prev.budgets, { id: makeId("bud"), trip_id: tripId, category, planned_amount: plannedAmount, currency: "INR" }],
        };
      }),
    [commit, tripId]
  );

  const addExpense = useCallback(
    (expense: Omit<Expense, "id" | "trip_id">) =>
      commit(
        (prev) => ({
          ...prev,
          expenses: [{ ...expense, id: makeId("exp"), trip_id: tripId }, ...prev.expenses],
        }),
        { action: "Logged", entity_type: "Expense", entity_title: expense.description }
      ),
    [commit, tripId]
  );

  const deleteExpense = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        expenses: prev.expenses.filter((e) => e.id !== id),
      })),
    [commit]
  );

  const setExchangeRate = useCallback(
    (rate: number, source: string, isManual: boolean) =>
      commit((prev) => ({
        ...prev,
        jpyToInrRate: rate,
        jpyToInrSource: source,
        jpyToInrManual: isManual,
        jpyToInrUpdatedAt: new Date().toISOString(),
      })),
    [commit]
  );

  const addPackingList = useCallback(
    (list: Omit<PackingList, "id" | "trip_id">) =>
      commit((prev) => ({
        ...prev,
        packingLists: [...prev.packingLists, { ...list, id: makeId("bag"), trip_id: tripId }],
      })),
    [commit, tripId]
  );

  const addPackingItem = useCallback(
    (item: Omit<PackingItem, "id" | "trip_id">) =>
      commit((prev) => ({
        ...prev,
        packingItems: [...prev.packingItems, { ...item, id: makeId("pi"), trip_id: tripId }],
      })),
    [commit, tripId]
  );

  const updatePackingItem = useCallback(
    (id: string, patch: Partial<PackingItem>) =>
      commit((prev) => ({
        ...prev,
        packingItems: prev.packingItems.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      })),
    [commit]
  );

  const deletePackingItem = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        packingItems: prev.packingItems.filter((p) => p.id !== id),
      })),
    [commit]
  );

  const addShoppingItem = useCallback(
    (item: Omit<ShoppingItem, "id" | "trip_id">) =>
      commit(
        (prev) => ({
          ...prev,
          shoppingItems: [{ ...item, id: makeId("shop"), trip_id: tripId }, ...prev.shoppingItems],
        }),
        { action: "Added", entity_type: "Shopping", entity_title: item.item_name }
      ),
    [commit, tripId]
  );

  const updateShoppingItem = useCallback(
    (id: string, patch: Partial<ShoppingItem>) =>
      commit((prev) => ({
        ...prev,
        shoppingItems: prev.shoppingItems.map((s) => (s.id === id ? { ...s, ...patch } : s)),
      })),
    [commit]
  );

  const deleteShoppingItem = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        shoppingItems: prev.shoppingItems.filter((s) => s.id !== id),
      })),
    [commit]
  );

  const addConnectivityPlan = useCallback(
    (plan: Omit<ConnectivityPlan, "id" | "trip_id">) =>
      commit((prev) => ({
        ...prev,
        connectivityPlans: [...prev.connectivityPlans, { ...plan, id: makeId("esim"), trip_id: tripId }],
      })),
    [commit, tripId]
  );

  const updateConnectivityPlan = useCallback(
    (id: string, patch: Partial<ConnectivityPlan>) =>
      commit((prev) => ({
        ...prev,
        connectivityPlans: prev.connectivityPlans.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      })),
    [commit]
  );

  const updateAppProgress = useCallback(
    (
      appId: string,
      travellerId: string,
      status: AppInstallationItem["traveller_progress"][string]
    ) =>
      commit((prev) => ({
        ...prev,
        apps: prev.apps.map((a) =>
          a.id === appId
            ? { ...a, traveller_progress: { ...a.traveller_progress, [travellerId]: status } }
            : a
        ),
      })),
    [commit]
  );

  const addAppItem = useCallback(
    (app: Omit<AppInstallationItem, "id" | "trip_id">) =>
      commit((prev) => ({
        ...prev,
        apps: [...prev.apps, { ...app, id: makeId("app"), trip_id: tripId }],
      })),
    [commit, tripId]
  );

  const addNote = useCallback(
    (note: Omit<NoteItem, "id" | "trip_id" | "updated_at">) =>
      commit(
        (prev) => ({
          ...prev,
          notes: [{ ...note, id: makeId("note"), trip_id: tripId, updated_at: new Date().toISOString() }, ...prev.notes],
        }),
        { action: "Created", entity_type: "Note", entity_title: note.title }
      ),
    [commit, tripId]
  );

  const updateNote = useCallback(
    (id: string, patch: Partial<NoteItem>) =>
      commit((prev) => ({
        ...prev,
        notes: prev.notes.map((n) =>
          n.id === id ? { ...n, ...patch, updated_at: new Date().toISOString() } : n
        ),
      })),
    [commit]
  );

  const deleteNote = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      })),
    [commit]
  );

  const addComment = useCallback(
    (body: string, linkedLabel?: string) =>
      commit((prev) => ({
        ...prev,
        comments: [
          ...prev.comments,
          {
            id: makeId("com"),
            trip_id: tripId,
            author_name: activeActor,
            body,
            linked_label: linkedLabel,
            created_at: new Date().toISOString(),
          },
        ],
      })),
    [activeActor, commit, tripId]
  );

  const addDecision = useCallback(
    (decision: Omit<DecisionItem, "id" | "trip_id">) =>
      commit((prev) => ({
        ...prev,
        decisions: [...prev.decisions, { ...decision, id: makeId("dec"), trip_id: tripId }],
      })),
    [commit, tripId]
  );

  const updateDecision = useCallback(
    (id: string, patch: Partial<DecisionItem>) =>
      commit((prev) => ({
        ...prev,
        decisions: prev.decisions.map((d) => (d.id === id ? { ...d, ...patch } : d)),
      })),
    [commit]
  );

  const addPreparationTask = useCallback(
    (task: Omit<PreparationTask, "id" | "trip_id">) =>
      commit((prev) => ({
        ...prev,
        preparationTasks: [...prev.preparationTasks, { ...task, id: makeId("prep"), trip_id: tripId }],
      })),
    [commit, tripId]
  );

  const updatePreparationTask = useCallback(
    (id: string, patch: Partial<PreparationTask>) =>
      commit((prev) => ({
        ...prev,
        preparationTasks: prev.preparationTasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      })),
    [commit]
  );

  const deletePreparationTask = useCallback(
    (id: string) =>
      commit((prev) => ({
        ...prev,
        preparationTasks: prev.preparationTasks.filter((t) => t.id !== id),
      })),
    [commit]
  );

  const markNotificationRead = useCallback(
    (id: string) =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
      })),
    []
  );

  const dismissNotification = useCallback(
    (id: string) =>
      setState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((n) => (n.id === id ? { ...n, is_dismissed: true } : n)),
      })),
    []
  );

  const resetWorkspace = useCallback(() => {
    const fresh = createInitialWorkspaceState(tripId);
    shouldSyncRef.current = true;
    setState(fresh);
    saveWorkspaceOffline(tripId, fresh);
  }, [tripId]);

  return (
    <TripContext.Provider
      value={{
        state,
        isLoaded,
        isOnline,
        pendingSyncCount,
        supabaseEnabled,
        theme,
        toggleTheme,
        activeActor,
        setActiveActor,
        updateTrip,
        updateTraveller,
        addPlace,
        updatePlace,
        deletePlace,
        addDay,
        updateDay,
        duplicateDay,
        addItineraryItem,
        updateItineraryItem,
        deleteItineraryItem,
        reorderDayItems,
        moveItemToDay,
        addTransportLeg,
        updateTransportLeg,
        deleteTransportLeg,
        addDocumentItem,
        updateDocumentItem,
        deleteDocumentItem,
        addBooking,
        updateBooking,
        deleteBooking,
        updateBudgetCategory,
        addExpense,
        deleteExpense,
        setExchangeRate,
        addPackingList,
        addPackingItem,
        updatePackingItem,
        deletePackingItem,
        addShoppingItem,
        updateShoppingItem,
        deleteShoppingItem,
        addConnectivityPlan,
        updateConnectivityPlan,
        updateAppProgress,
        addAppItem,
        addNote,
        updateNote,
        deleteNote,
        addComment,
        addDecision,
        updateDecision,
        addPreparationTask,
        updatePreparationTask,
        deletePreparationTask,
        markNotificationRead,
        dismissNotification,
        syncNow,
        resetWorkspace,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error("useTrip must be used within TripProvider");
  return ctx;
}
