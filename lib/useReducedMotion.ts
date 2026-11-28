"use client";

import { useSyncExternalStore } from "react";

/**
 * The visitor's `prefers-reduced-motion` setting, safe to branch rendering on.
 *
 * Use this, not framer-motion's `useReducedMotion`. Framer's hook reads the
 * media query on the client's very first render, but the server cannot know
 * the setting and always renders the full-motion tree. Any component that
 * renders something different under reduced motion — `return null`, a static
 * frame instead of an animated one — therefore hydrated against HTML it did not
 * produce, and React threw a hydration error (#418) on every page, for exactly
 * the visitors who asked for less motion.
 *
 * `useSyncExternalStore` fixes that by design: during hydration React uses the
 * server snapshot (`false`, matching the server HTML), then immediately
 * re-renders with the real value. Reduced-motion visitors get the same end
 * state as before; the first render simply agrees with the server.
 *
 * Also live: it follows the setting if the visitor changes it with the page
 * open, which framer's hook did too.
 */
const QUERY = "(prefers-reduced-motion: reduce)";

const subscribe = (onChange: () => void) => {
  const mq = window.matchMedia(QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export function useReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
