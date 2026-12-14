import type { TrainingLog } from "@/engine/scheduler.ts";

const DATABASE = "form-training";
const STORE = "logs";
const FALLBACK_KEY = "form-training-logs";

function sortLogs(logs: TrainingLog[]): TrainingLog[] {
  return logs.sort((left, right) => right.loggedAt.localeCompare(left.loggedAt));
}

export function mergeLogs(
  indexedDbLogs: TrainingLog[],
  fallbackLogs: TrainingLog[],
): TrainingLog[] {
  const merged = new Map(fallbackLogs.map((log) => [log.id, log]));
  for (const log of indexedDbLogs) merged.set(log.id, log);
  return sortLogs([...merged.values()]);
}

function readFallbackLogs(): TrainingLog[] {
  try {
    return sortLogs(
      JSON.parse(localStorage.getItem(FALLBACK_KEY) ?? "[]") as TrainingLog[],
    );
  } catch {
    return [];
  }
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadLogs(): Promise<TrainingLog[]> {
  if (typeof window === "undefined") return [];
  try {
    if (typeof indexedDB === "undefined") {
      return readFallbackLogs();
    }
    const database = await openDatabase();
    const stored = await new Promise<TrainingLog[]>((resolve, reject) => {
      const request = database.transaction(STORE).objectStore(STORE).getAll();
      request.onsuccess = () =>
        resolve(request.result as TrainingLog[]);
      request.onerror = () => reject(request.error);
    });
    const fallback = readFallbackLogs();
    const merged = mergeLogs(stored, fallback);
    if (fallback.length > 0) {
      await new Promise<void>((resolve, reject) => {
        const transaction = database.transaction(STORE, "readwrite");
        const store = transaction.objectStore(STORE);
        for (const log of merged) store.put(log);
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      });
      try {
        localStorage.removeItem(FALLBACK_KEY);
      } catch {
        return merged;
      }
    }
    return merged;
  } catch {
    return readFallbackLogs();
  }
}

export async function saveLog(log: TrainingLog): Promise<void> {
  const logs = await loadLogs();
  const updated = [log, ...logs.filter((item) => item.id !== log.id)];
  try {
    if (typeof indexedDB === "undefined") throw new Error("IndexedDB unavailable");
    const database = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE, "readwrite");
      transaction.objectStore(STORE).put(log);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  } catch {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(updated));
  }
}

