import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PageHeader from "@/components/PageHeader";
import CodeExplainerPlayer from "@/components/engineering/CodeExplainerPlayer";
import { getCodeExplainer, getSectionCopy } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const explainer = await getCodeExplainer();
  const name = explainer?.robot.name ?? "Robot";
  return {
    title: `${name} Code Explainer`,
    description: `A narrated video series on how ${name}'s robot code is structured: subsystems, commands and triggers, the shot cycle state machine, and autonomous.`,
  };
}

/**
 * The code explainer series: one player, one chapter list.
 *
 * Its own page rather than a section on /engineering, for the same reason the
 * PID Lab gets one — it is something to sit with for twenty minutes, and a URL
 * of its own is what a coach can send to a new student or another team.
 */
export default async function CodeExplainerPage() {
  const [explainer, copy] = await Promise.all([getCodeExplainer(), getSectionCopy()]);
  if (!explainer || explainer.chapters.length === 0) notFound();

  return (
    <>
      <PageHeader {...copy("codeExplainer.header", { robot: explainer.robot.name, n: explainer.chapters.length })} />
      <section className="shell pb-[calc(var(--section-gap)/2)]">
        <CodeExplainerPlayer chapters={explainer.chapters} />
      </section>
    </>
  );
}
