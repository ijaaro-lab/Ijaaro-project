import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";

/**
 * Tiny stale-while-revalidate cache.
 *
 * - Cached data renders immediately (no spinner on revisit); a background refetch keeps it fresh.
 * - `prefetchQuery` warms a page's data before the user opens it.
 * - Private (per-user) data lives in memory only and is wiped on sign-out.
 *   `persist: true` is for PUBLIC data only (stored in localStorage for instant first paint).
 */

type Entry = {
  data?: unknown;
  error?: string | null;
  at: number;
  promise?: Promise<unknown>;
};

const store = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();
const PERSIST_PREFIX = "ijaaro-cache:";

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

function setEntry(key: string, entry: Entry) {
  store.set(key, entry);
  emit(key);
}

function hydrate(key: string, persist: boolean): Entry | undefined {
  const hit = store.get(key);
  if (hit || !persist) return hit;
  try {
    const raw = window.localStorage.getItem(PERSIST_PREFIX + key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { data: unknown; at: number };
    const entry: Entry = { data: parsed.data, at: parsed.at, error: null };
    store.set(key, entry);
    return entry;
  } catch {
    return undefined;
  }
}

export type QueryOptions = {
  /** Keep in localStorage. PUBLIC data only. */
  persist?: boolean;
  /** Age after which a background refetch runs. Default 30s. */
  staleMs?: number;
};

export function fetchQuery<T>(key: string, fetcher: () => Promise<T>, opts: QueryOptions = {}): Promise<T> {
  const current = store.get(key);
  if (current?.promise) return current.promise as Promise<T>;
  const promise = fetcher().then(
    (data) => {
      setEntry(key, { data, error: null, at: Date.now() });
      if (opts.persist) {
        try {
          window.localStorage.setItem(PERSIST_PREFIX + key, JSON.stringify({ data, at: Date.now() }));
        } catch {
          /* quota / private mode: memory cache still works */
        }
      }
      return data;
    },
    (err: unknown) => {
      const prev = store.get(key);
      setEntry(key, {
        data: prev?.data,
        at: prev?.at ?? 0,
        error: err instanceof Error ? err.message : String(err ?? "Failed to load"),
      });
      throw err;
    },
  );
  store.set(key, { ...(current ?? { at: 0 }), promise });
  return promise;
}

function isFresh(entry: Entry | undefined, staleMs: number) {
  return Boolean(entry && entry.data !== undefined && Date.now() - entry.at < staleMs);
}

/** Warm the cache in the background (no-op if fresh data or a request is already in flight). */
export function prefetchQuery<T>(key: string, fetcher: () => Promise<T>, opts: QueryOptions = {}) {
  const entry = hydrate(key, Boolean(opts.persist));
  if (entry?.promise || isFresh(entry, opts.staleMs ?? 30_000)) return;
  void fetchQuery(key, fetcher, opts).catch(() => {});
}

/** Drop all in-memory data (call on sign-out so the next user never sees it). */
export function clearQueryCache() {
  const keys = [...store.keys()];
  store.clear();
  keys.forEach(emit);
}

const noopSubscribe = () => () => {};

export function useCachedQuery<T>(
  key: string | null,
  fetcher: () => Promise<T>,
  opts: QueryOptions = {},
) {
  const { persist = false, staleMs = 30_000 } = opts;
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const subscribe = useCallback(
    (cb: () => void) => {
      if (!key) return () => {};
      const set = listeners.get(key) ?? new Set();
      set.add(cb);
      listeners.set(key, set);
      return () => {
        set.delete(cb);
      };
    },
    [key],
  );
  const entry = useSyncExternalStore(
    key ? subscribe : noopSubscribe,
    () => (key ? hydrate(key, persist) : undefined),
  );

  useEffect(() => {
    if (!key) return;
    const e = hydrate(key, persist);
    if (e?.promise || isFresh(e, staleMs)) return;
    void fetchQuery(key, () => fetcherRef.current(), { persist }).catch(() => {});
  }, [key, persist, staleMs]);

  const refresh = useCallback(() => {
    if (!key) return Promise.resolve(undefined);
    return fetchQuery(key, () => fetcherRef.current(), { persist }).catch(() => undefined);
  }, [key, persist]);

  const data = entry?.data as T | undefined;
  return {
    data,
    error: entry?.error ?? null,
    /** True only when there is nothing to show yet (first ever load). */
    loading: Boolean(key) && data === undefined && !entry?.error,
    /** A background refresh is running while cached data is shown. */
    refreshing: Boolean(entry?.promise),
    refresh,
  };
}
