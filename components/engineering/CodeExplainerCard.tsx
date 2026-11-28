import Link from "next/link";
import Reveal from "@/components/Reveal";
import type { CodeChapter } from "@/lib/content";

/**
 * The entry point to the code explainer, shown on the engineering page and on
 * the page of the robot whose code it explains.
 *
 * Same shape as the PID Lab card on purpose: a short pitch and a link out to a
 * page of its own, rather than six videos stacked inside a page that is about
 * something else. The chapter titles on the right are the table of contents —
 * they tell a judge or a sponsor what the series covers without pressing play.
 */
export default function CodeExplainerCard({ robotName, chapters }: { robotName: string; chapters: CodeChapter[] }) {
  const minutes = Math.round(chapters.reduce((s, c) => s + (c.durationSeconds ?? 0), 0) / 60);
  return (
    <Reveal className="hud-frame relative overflow-hidden">
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{
          background: "radial-gradient(ellipse 60% 100% at 85% 50%, rgba(17,115,241,0.16), transparent 70%)",
        }}
      />
      <div className="relative grid gap-8 p-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-center lg:p-10">
        <div>
          <p className="micro">
            Video series · {chapters.length} chapters{minutes > 0 ? ` · ${minutes} min` : ""}
          </p>
          <h3
            className="glow-text mt-2"
            style={{
              fontFamily: "var(--font-display)",
              fontWeight: 900,
              fontSize: "clamp(22px, 3.4vw, 34px)",
              lineHeight: 1.1,
              letterSpacing: "0.02em",
            }}
          >
            {robotName} Code Explainer
          </h3>
          <p
            className="mt-4 max-w-xl text-[var(--color-text-secondary)]"
            style={{ fontSize: "clamp(15px, 1.7vw, 17px)", lineHeight: 1.65 }}
          >
            How we teach new programmers our robot code, using real code from {robotName}. Each part of
            the robot is its own file, triggers turn button presses into commands, and one coach object
            runs every shot. Narrated, captioned, and made for students who have never coded.
          </p>

          <Link
            href="/engineering/code"
            className="cta cta-accent glow-box mt-7 inline-block border"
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
            Watch the series →
          </Link>
        </div>

        <ol className="flex flex-col gap-3">
          {chapters.map((c) => (
            <li key={c.id} className="border-l-2 pl-4" style={{ borderColor: "var(--color-border-active)" }}>
              <span className="micro">Chapter {c.number}</span>
              <span
                className="mt-0.5 block text-[var(--color-text-secondary)]"
                style={{ fontSize: "15px", lineHeight: 1.4 }}
              >
                {c.title}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </Reveal>
  );
}
