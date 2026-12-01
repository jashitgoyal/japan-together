import { openDB, type IDBPDatabase } from "idb";
import type { TripWorkspaceState } from "@/types/trip";

const DB_NAME = "japan-together-offline";
const DB_VERSION = 1;
const STORE_WORKSPACE = "workspace";
const STORE_QUEUE = "sync_queue";

export interface QueuedMutation {
  id: string;
  timestamp: string;
  entityType: string;
  action: string;
  payload: unknown;
}

async function getDb(): Promise<IDBPDatabase | null> {
  if (typeof window === "undefined") return null;
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_WORKSPACE)) {
        db.createObjectStore(STORE_WORKSPACE);
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: "id" });
      }
    },
  });
}

export async function saveWorkspaceOffline(tripId: string, state: TripWorkspaceState): Promise<void> {
  try {
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(`jt-ws-${tripId}`, JSON.stringify(state));
      } catch {
        // localStorage quota exceeded for large attachments; IndexedDB handles full payload
      }
    }
    const db = await getDb();
    if (!db) return;
    await db.put(STORE_WORKSPACE, state, tripId);
  } catch (err) {
    console.warn("IndexedDB save skipped:", err);
  }
}

export async function loadWorkspaceOffline(tripId: string): Promise<TripWorkspaceState | null> {
  try {
    const db = await getDb();
    if (db) {
      const data = await db.get(STORE_WORKSPACE, tripId);
      if (data) return data as TripWorkspaceState;
    }
    if (typeof window !== "undefined") {
      const raw = localStorage.getItem(`jt-ws-${tripId}`);
      if (raw) return JSON.parse(raw) as TripWorkspaceState;
    }
    return null;
  } catch {
    return null;
  }
}

export async function enqueueOfflineMutation(mutation: QueuedMutation): Promise<void> {
  try {
    const db = await getDb();
    if (!db) return;
    await db.put(STORE_QUEUE, mutation);
  } catch {
    // ignore
  }
}

export async function getQueuedMutations(): Promise<QueuedMutation[]> {
  try {
    const db = await getDb();
    if (!db) return [];
    return (await db.getAll(STORE_QUEUE)) as QueuedMutation[];
  } catch {
    return [];
  }
}

export async function clearQueuedMutations(): Promise<void> {
  try {
    const db = await getDb();
    if (!db) return;
    await db.clear(STORE_QUEUE);
  } catch {
    // ignore
  }
}
