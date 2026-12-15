import { lazy, type ComponentType, type LazyExoticComponent } from "react";

/** Route groups, so we only warm the code a visitor can actually open. */
export type PageGroup = "public" | "common" | "landlord" | "renter" | "utility" | "admin";

const registry = new Map<PageGroup, Array<() => Promise<unknown>>>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>;

/**
 * `React.lazy` for a named export, plus a `preload()` that starts the download early.
 * Each page becomes its own chunk; preloading on idle means navigation never waits.
 */
export function lazyPage<M extends Record<K, AnyComponent>, K extends keyof M & string>(
  group: PageGroup,
  load: () => Promise<M>,
  name: K,
): LazyExoticComponent<M[K]> & { preload: () => Promise<M> } {
  let pending: Promise<M> | null = null;
  const preload = () => {
    pending ??= load().catch((err) => {
      pending = null; // allow a retry after a network blip
      throw err;
    });
    return pending;
  };
  const list = registry.get(group) ?? [];
  list.push(preload);
  registry.set(group, list);
  const Component = lazy(() => preload().then((m) => ({ default: m[name] })));
  return Object.assign(Component, { preload });
}

/** Run `fn` when the browser is idle (or soon, where idle callbacks are unsupported). */
export function whenIdle(fn: () => void, timeout = 2000): () => void {
  if (typeof window === "undefined") return () => {};
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(fn, { timeout });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(fn, 600);
  return () => window.clearTimeout(id);
}

/** Respect data-saver / very slow connections: skip speculative downloads there. */
function connectionAllowsPrefetch(): boolean {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection;
  if (!c) return true;
  if (c.saveData) return false;
  return !/(^|-)2g$/.test(c.effectiveType ?? "");
}

const warmed = new Set<PageGroup>();

/** Download every page chunk of the given groups in the background, a few at a time. */
export function preloadPages(...groups: PageGroup[]) {
  if (!connectionAllowsPrefetch()) return;
  const queue: Array<() => Promise<unknown>> = [];
  for (const g of groups) {
    if (warmed.has(g)) continue;
    warmed.add(g);
    queue.push(...(registry.get(g) ?? []));
  }
  const next = () => {
    const batch = queue.splice(0, 4);
    if (batch.length === 0) return;
    void Promise.allSettled(batch.map((p) => p())).then(() => whenIdle(next, 1500));
  };
  whenIdle(next);
}
