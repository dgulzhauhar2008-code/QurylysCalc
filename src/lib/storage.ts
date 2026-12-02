import { useCallback, useEffect, useState } from "react";

export type RecentItem = {
  id: string;
  calcId: string;
  inputs: Record<string, string>;
  value: number;
  at: number;
};

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function useStored<T>(key: string, fallback: T) {
  const [val, setVal] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    const h = (e: StorageEvent) => {
      if (e.key === key) setVal(read(key, fallback));
    };
    window.addEventListener("storage", h);
    return () => window.removeEventListener("storage", h);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const set = useCallback(
    (fn: (prev: T) => T) => {
      setVal((prev) => {
        const next = fn(prev);
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          /* ignore quota */
        }
        return next;
      });
    },
    [key],
  );
  return [val, set] as const;
}

export function useRecent() {
  const [items, set] = useStored<RecentItem[]>("qc.recent", []);
  const add = useCallback(
    (item: Omit<RecentItem, "id" | "at">) =>
      set((p) => [{ ...item, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, at: Date.now() }, ...p].slice(0, 12)),
    [set],
  );
  const remove = useCallback((id: string) => set((p) => p.filter((x) => x.id !== id)), [set]);
  const clear = useCallback(() => set(() => []), [set]);
  return { items, add, remove, clear };
}

export function useSavedFormulas() {
  const [ids, set] = useStored<string[]>("qc.saved", []);
  const toggle = useCallback((id: string) => set((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])), [set]);
  return { ids, toggle };
}
