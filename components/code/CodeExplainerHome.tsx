"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import Reveal from "@/components/Reveal";
import type { CodeChapter } from "@/lib/content";
import { useWatchedChapters } from "@/lib/useWatchedChapters";

/**
 * The code explainer's home screen: a grid of chapters, each opening in a
 * modal player.
 *
 * Built to match the standalone home screen the team first used with the
 * series (one big title, a "start / continue" button, chapter cards with their
 * own numbered posters) rather than a sidebar playlist — the grid reads as
 * "six short things you can finish", which is the whole pitch to a nervous new
 * programmer.
 *
 * Playback rules are the same as the BIOBUZZ field guide: nothing plays until
 * a visitor picks a chapter, there is no loop, controls are native, and a
 * finished chapter offers "up next" instead of rolling on. That is also why
 * there is no reduced-motion branch for the video itself. Captions are burned
 * into the videos, so there is no <track>.
 */
const fmt = (s: number | null) =>
  s == null ? null : `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}`;

export default function CodeExplainerHome({
  chapters,
  eyebrow,
  title,
  intro,
  logo,
}: {
  chapters: CodeChapter[];
  eyebrow: string;
  title: string;
  intro?: string;
  logo: string | null;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [current, setCurrent] = useState<number | null>(null);
  const [ended, setEnded] = useState(false);
  const { watched, markWatched } = useWatchedChapters();

  const watchedCount = chapters.filter((c) => watched.includes(c.id)).length;
  const nextUp = chapters.find((c) => !watched.includes(c.id)) ?? chapters[0];
  const chapter = current == null ? null : chapters[current];
  const following = current == null ? null : chapters[current + 1];

  // Opening a chapter is the visitor asking to watch it, so it plays. The
  // <video> is keyed by chapter, so play once React has mounted the new one.
  const open = (i: number) => {
    setEnded(false);
    setCurrent(i);
    if (!dialogRef.current?.open) dialogRef.current?.showModal();
    requestAnimationFrame(() => videoRef.current?.play().catch(() => {}));
  };

  const close = () => dialogRef.current?.close();

  const ctaStyle = {
    fontFamily: "var(--font-heading)",
    fontWeight: 700,
    fontSize: "15px",
    letterSpacing: "0.14em",
    textTransform: "uppercase" as const,
  };

  return (
    <>
      {/* ── Title block ───────────────────────────────────────────── */}
      <section className="shell pt-12 pb-10 sm:pt-16">
        <div className="grid items-center gap-8 sm:grid-cols-[auto_minmax(0,1fr)]">
          {logo && (
            <Image
              src={logo}
              alt="Nova Pyra FTC 25619"
              width={240}
              height={160}
              priority
              className="mx-auto h-auto w-[170px] sm:mx-0 sm:w-[220px]"
              // The logo art sits on black; screen drops the black against the
              // page instead of drawing a rectangle.
              style={{ mixBlendMode: "screen" }}
            />
          )}
          <div className="text-center sm:text-left">
            <p className="micro">{eyebrow}</p>
            <h1
              className="glow-text mt-2"
              style={{
                fontFamily: "var(--font-display)",
                fontWeight: 900,
                fontSize: "clamp(32px, 6vw, 64px)",
                lineHeight: 1.02,
                letterSpacing: "0.03em",
                textTransform: "uppercase",
              }}
            >
              {title}
            </h1>
            {intro && (
              <p
                className="mx-auto mt-4 max-w-2xl text-[var(--color-text-secondary)] sm:mx-0"
                style={{ fontSize: "clamp(16px, 1.9vw, 19px)", lineHeight: 1.55 }}
              >
                {intro}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:justify-start">
              <button
                type="button"
                onClick={() => open(chapters.indexOf(nextUp))}
                className="cta glow-box border"
                style={{
                  ...ctaStyle,
                  color: "var(--color-black)",
                  background: "var(--color-cyan)",
                  borderColor: "var(--color-cyan)",
                  padding: "13px 26px",
                }}
              >
                ▶ {watchedCount === 0 ? "Start with" : "Continue:"} Chapter {nextUp.number}
              </button>
              <span className="micro" style={{ color: "var(--color-text-muted)" }}>
                {watchedCount} of {chapters.length} chapters watched
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Chapter grid ──────────────────────────────────────────── */}
      <section className="shell pb-[calc(var(--section-gap)/2)]">
        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {chapters.map((c, i) => {
            const done = watched.includes(c.id);
            return (
              <Reveal as="li" key={c.id} delay={i * 0.05}>
                <button
                  type="button"
                  onClick={() => open(i)}
                  aria-label={`Play chapter ${c.number}: ${c.title}`}
                  className="hud-frame group block h-full w-full overflow-hidden bg-[var(--color-black)] text-left transition-[border-color,box-shadow] duration-200 hover:border-[var(--color-border-active)] motion-reduce:transition-none"
                >
                  <span className="relative block aspect-video overflow-hidden bg-black">
                    {c.poster && (
                      <Image
                        src={c.poster}
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                        className="object-cover"
                      />
                    )}
                    <span
                      className="absolute top-3 right-3 border px-2.5 py-1"
                      style={{
                        fontFamily: "var(--font-heading)",
                        fontWeight: 700,
                        fontSize: "14px",
                        letterSpacing: "0.04em",
                        color: done ? "var(--color-black)" : "var(--color-text-primary)",
                        background: done ? "var(--color-live)" : "rgba(0,0,0,0.75)",
                        borderColor: done ? "var(--color-live)" : "var(--color-border)",
                      }}
                    >
                      {done ? "✓ Watched" : fmt(c.durationSeconds)}
                    </span>
                    <span
                      className="absolute inset-0 grid place-items-center opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                      aria-hidden="true"
                    >
                      <span
                        className="grid h-16 w-16 place-items-center rounded-full"
                        style={{ background: "var(--color-cyan)", boxShadow: "0 0 30px var(--color-cyan)" }}
                      >
                        <svg width="26" height="26" viewBox="0 0 24 24">
                          <path d="M7 4l14 8-14 8z" fill="var(--color-black)" />
                        </svg>
                      </span>
                    </span>
                  </span>
                  <span className="block border-t border-[var(--color-border)] p-5">
                    <span className="micro block" style={{ color: "var(--color-cyan)" }}>
                      Chapter {c.number}
                    </span>
                    <span
                      className="mt-1.5 block"
                      style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "21px", lineHeight: 1.2 }}
                    >
                      {c.title}
                    </span>
                    {c.subtitle && (
                      <span
                        className="mt-1.5 block text-[var(--color-text-secondary)]"
                        style={{ fontSize: "15px", lineHeight: 1.45 }}
                      >
                        {c.subtitle}
                      </span>
                    )}
                  </span>
                </button>
              </Reveal>
            );
          })}
        </ol>
        <p className="mt-8 text-[var(--color-text-muted)]" style={{ fontSize: "15px", lineHeight: 1.6 }}>
          Watch in order: each chapter builds on the last. Every chapter ends with a &ldquo;Check
          yourself&rdquo; question — pause the video and decide before the answer appears.
        </p>
      </section>

      {/* ── Player ────────────────────────────────────────────────── */}
      <dialog
        ref={dialogRef}
        onClose={() => {
          videoRef.current?.pause();
          setEnded(false);
        }}
        onClick={(e) => {
          if (e.target === dialogRef.current) close();
        }}
        aria-label={chapter ? `Chapter ${chapter.number}: ${chapter.title}` : "Chapter player"}
        className="m-auto w-[min(1180px,96vw)] max-w-none border border-[var(--color-border-active)] bg-[var(--color-black)] p-0 text-[var(--color-text-primary)] backdrop:bg-black/85"
      >
        {chapter && (
          <>
            <div className="relative bg-black">
              <video
                key={chapter.id}
                ref={videoRef}
                src={chapter.video ?? undefined}
                poster={chapter.poster ?? undefined}
                controls
                playsInline
                preload="none"
                className="block aspect-video w-full"
                onTimeUpdate={(e) => {
                  const v = e.currentTarget;
                  if (v.duration && v.currentTime / v.duration > 0.9) markWatched(chapter.id);
                }}
                onPlay={() => setEnded(false)}
                onEnded={() => {
                  markWatched(chapter.id);
                  setEnded(true);
                }}
              />
              {ended && following && (
                <div className="absolute inset-0 grid place-items-center bg-black/85 p-6 text-center">
                  <div>
                    <p className="micro" style={{ color: "var(--color-cyan)" }}>
                      Up next
                    </p>
                    <p
                      className="mt-2"
                      style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(18px, 2.6vw, 28px)" }}
                    >
                      Chapter {following.number}: {following.title}
                    </p>
                    <button
                      type="button"
                      onClick={() => open(current! + 1)}
                      className="cta glow-box mt-5 border"
                      style={{
                        ...ctaStyle,
                        color: "var(--color-black)",
                        background: "var(--color-cyan)",
                        borderColor: "var(--color-cyan)",
                        padding: "12px 24px",
                      }}
                    >
                      Play chapter {following.number} →
                    </button>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 p-4">
              <p className="mr-auto" style={{ fontFamily: "var(--font-heading)", fontWeight: 700, fontSize: "18px" }}>
                Chapter {chapter.number}: {chapter.title}
              </p>
              {[
                { label: "◀ Previous", to: current! - 1, ok: current! > 0 },
                { label: "Next ▶", to: current! + 1, ok: current! < chapters.length - 1 },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  disabled={!b.ok}
                  onClick={() => open(b.to)}
                  className="border border-[var(--color-border)] px-4 py-2 hover:border-[var(--color-border-active)] disabled:opacity-35"
                  style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "15px" }}
                >
                  {b.label}
                </button>
              ))}
              <button
                type="button"
                onClick={close}
                className="border border-[var(--color-border)] px-4 py-2 hover:border-[var(--color-border-active)]"
                style={{ fontFamily: "var(--font-heading)", fontWeight: 600, fontSize: "15px" }}
              >
                Close ✕
              </button>
            </div>
          </>
        )}
      </dialog>
    </>
  );
}
