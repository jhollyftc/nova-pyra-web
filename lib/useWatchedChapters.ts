"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

/**
 * Which code explainer chapters this visitor has watched.
 *
 * A per-browser convenience for a student working through the series — kept
 * in localStorage, never anything the site depends on. Read through
 * useSyncExternalStore so the server and the hydrating client both see an
 * empty list first (no hydration mismatch), then the real one.
 */
const KEY = "novapyra-code-explainer-watched";
const CHANGE = "novapyra-code-explainer-watched-change";

const subscribe = (cb: () => void) => {
  window.addEventListener("storage", cb);
  window.addEventListener(CHANGE, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(CHANGE, cb);
  };
};

const snapshot = () => {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
};

const parse = (raw: string): string[] => {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

export function useWatchedChapters() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const watched = useMemo(() => parse(raw), [raw]);

  const markWatched = useCallback(
    (id: string) => {
      if (watched.includes(id)) return;
      try {
        localStorage.setItem(KEY, JSON.stringify([...watched, id]));
        window.dispatchEvent(new Event(CHANGE));
      } catch {
        /* private mode or blocked storage: ticks just don't persist */
      }
    },
    [watched],
  );

  return { watched, markWatched };
}
