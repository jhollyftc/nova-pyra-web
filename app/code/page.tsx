import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CodeExplainerHome from "@/components/code/CodeExplainerHome";
import { getCodeExplainer, getSectionCopy, getSettings } from "@/lib/content";

export async function generateMetadata(): Promise<Metadata> {
  const explainer = await getCodeExplainer();
  const name = explainer?.robot.name ?? "our robot";
  return {
    title: "Code Explainer",
    description: `Robot code, uncomplicated: a narrated video series on how ${name}'s code is built, so new programmers see the big picture before the syntax.`,
  };
}

/**
 * The code explainer series, at its own top-level tab.
 *
 * It started as a section under /engineering, but it is its own thing — a
 * place a coach sends a new student, or another team — so it gets its own
 * tab and its own home screen. /engineering/code redirects here.
 */
export default async function CodePage() {
  const [explainer, copy, settings] = await Promise.all([getCodeExplainer(), getSectionCopy(), getSettings()]);
  if (!explainer || explainer.chapters.length === 0) notFound();

  const header = copy("codeExplainer.header", { robot: explainer.robot.name, n: explainer.chapters.length });

  return (
    <CodeExplainerHome
      chapters={explainer.chapters}
      eyebrow={header.eyebrow}
      title={header.title}
      intro={header.intro}
      logo={settings?.logoPoster ?? null}
    />
  );
}
