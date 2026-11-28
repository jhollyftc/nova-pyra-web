"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CodeChapter } from "@/lib/content";

/**
 * The code explainer's player and chapter list.
 *
 * Same rules as the BIOBUZZ field guide (`components/season/FieldGuideVideo`):
 * these are narrated lessons with sound and an ending, so nothing autoplays on
 * page load, nothing loops, controls are native, and `preload="none"` keeps a
 * 40 MB file from downloading for someone who only came to read. That is also
 * why there is no reduced-motion branch — no video moves until a visitor asks.
 *
 * Choosing a chapter from the list IS a request to watch it, so that click
 * starts playback. When a chapter ends, an "up next" panel offers the next one
 * instead of rolling straight into it.
 *
 * Captions are burned into the video, so there is no <track>.
 *
 * "Watched" ticks live in localStorage — a per-visitor convenience for a
 * student working through the series, never anything the site relies on.
 */
const KEY = "novapyra-code-explainer-watched";

// localStorage as an external store: the server and first client render both
// see "[]", then the real list arrives without a hydration mismatch.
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

const fmt = (s: number | null) => (s == null ? null : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`);

export default function CodeExplainerPlayer({ chapters }: { chapters: CodeChapter[] }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [index, setIndex] = useState(0);
  const [ended, setEnded] = useState(false);
  const watchedRaw = useSyncExternalStore(subscribe, snapshot, () => "[]");
  const watched = useMemo(() => parse(watchedRaw), [watchedRaw]);
  // Set by a click in the chapter list; consumed once the new chapter mounts.
  const playRequested = useRef(false);

  const current = chapters[index];
  const next = chapters[index + 1];

  // A chapter picked from the list should start playing once its source loads.
  useEffect(() => {
    if (!playRequested.current) return;
    playRequested.current = false;
    videoRef.current?.play().catch(() => {});
  }, [index]);

  const choose = (i: number) => {
    setEnded(false);
    if (i === index) {
      videoRef.current?.play().catch(() => {});
      return;
    }
    playRequested.current = true;
    setIndex(i);
  };

  const markWatched = () => {
    if (!current || watched.includes(current.id)) return;
    try {
      localStorage.setItem(KEY, JSON.stringify([...watched, current.id]));
      window.dispatchEvent(new Event(CHANGE));
    } catch {
      /* private mode or blocked storage: ticks just don't persist */
    }
  };

  if (!current) return null;

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-start">
      <div>
        <div className="hud-frame scanlines relative overflow-hidden bg-black">
          <video
            key={current.id}
            ref={videoRef}
            src={current.video ?? undefined}
            poster={current.poster ?? undefined}
            controls
            playsInline
            preload="none"
            className="block aspect-video w-full"
            aria-label={`Chapter ${current.number}: ${current.title}`}
            onTimeUpdate={(e) => {
              const v = e.currentTarget;
              if (v.duration && v.currentTime / v.duration > 0.9) markWatched();
            }}
            onPlay={() => setEnded(false)}
            onEnded={() => {
              markWatched();
              setEnded(true);
            }}
          />
          {ended && next && (
            <div className="absolute inset-0 grid place-items-center bg-black/80 p-6 text-center">
              <div>
                <p className="micro">Up next</p>
                <p
                  className="mt-2"
                  style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(18px, 2.6vw, 28px)" }}
                >
                  Chapter {next.number}: {next.title}
                </p>
                <button
                  type="button"
                  onClick={() => choose(index + 1)}
                  className="cta cta-accent glow-box mt-5 inline-block border"
                  style={{
                    fontFamily: "var(--font-heading)",
                    fontWeight: 700,
                    fontSize: "15px",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "var(--color-accent)",
                    borderColor: "var(--color-border-active)",
                    padding: "12px 26px",
                  }}
                >
                  Play chapter {next.number} →
                </button>
              </div>
            </div>
          )}
        </div>
        <div className="mt-4">
          <p className="micro">Chapter {current.number}</p>
          <h2
            className="mt-1"
            style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(20px, 2.8vw, 30px)", lineHeight: 1.15 }}
          >
            {current.title}
          </h2>
          {current.subtitle && (
            <p className="mt-2 text-[var(--color-text-secondary)]" style={{ fontSize: "clamp(15px, 1.7vw, 17px)", lineHeight: 1.55 }}>
              {current.subtitle}
            </p>
          )}
        </div>
      </div>

      <ol className="flex flex-col gap-3" aria-label="Chapters">
        {chapters.map((ch, i) => {
          const active = i === index;
          const done = watched.includes(ch.id);
          return (
            <li key={ch.id}>
              <button
                type="button"
                onClick={() => choose(i)}
                aria-current={active ? "true" : undefined}
                className="hud-frame grid w-full grid-cols-[112px_minmax(0,1fr)] items-center gap-4 p-3 text-left transition-colors"
                style={{
                  background: active ? "var(--color-surface)" : "transparent",
                  borderColor: active ? "var(--color-border-active)" : undefined,
                }}
              >
                <span className="relative block aspect-video overflow-hidden border border-[var(--color-border)] bg-black">
                  {ch.poster && (
                    <Image src={ch.poster} alt="" fill sizes="112px" className="object-cover" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="micro flex items-center gap-2">
                    Ch {ch.number}
                    {fmt(ch.durationSeconds) && <span>· {fmt(ch.durationSeconds)}</span>}
                    {done && (
                      <span style={{ color: "var(--color-live)" }} aria-label="watched">
                        ✓
                      </span>
                    )}
                  </span>
                  <span
                    className="mt-1 block"
                    style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "17px", lineHeight: 1.2 }}
                  >
                    {ch.title}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
