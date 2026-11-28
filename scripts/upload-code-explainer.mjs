#!/usr/bin/env node
/**
 * Upload the code explainer series to Sanity.
 *
 *   node scripts/upload-code-explainer.mjs              # defaults to ~/Desktop/NovaPyraCodeExplainer
 *   node scripts/upload-code-explainer.mjs <folder>
 *
 * The videos are made outside this repo (a Remotion project in that folder) and
 * never belong in `public/`. This pushes them to Sanity as file assets and
 * writes one `codeChapter` document per chapter, which is what the site reads.
 *
 * Reads from the folder:
 *   explainer/content/chapters.json      chapter numbers, titles, subtitles
 *   web-upload/chN.mp4, chN-poster.jpg   the web-encoded video and its poster
 *
 * Safe to re-run. Document ids are fixed (`codeChapter-<robot>-<n>`), so a
 * second run replaces rather than duplicates, and Sanity de-duplicates assets
 * by content hash, so an unchanged video is not stored twice.
 *
 * Needs SANITY_API_WRITE_TOKEN in .env.local (Editor permissions — see
 * .env.local.example). The robot is looked up by slug; pass --robot=<slug> to
 * attach the series to a different one (default: drakos).
 *
 * --posters-only replaces just the poster images on existing chapters, without
 * re-sending ~90 MB of video.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createClient } from "@sanity/client";

const args = process.argv.slice(2);
const robotSlug = (args.find((a) => a.startsWith("--robot=")) ?? "--robot=drakos").split("=")[1];
const postersOnly = args.includes("--posters-only");
const folder = path.resolve(args.find((a) => !a.startsWith("--")) ?? path.join(os.homedir(), "Desktop", "NovaPyraCodeExplainer"));

// ── env ────────────────────────────────────────────────────────────────
const env = Object.fromEntries(
  fs
    .readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((l) => /^[A-Z_]+=/.test(l))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i), l.slice(i + 1).trim().replace(/^["']|["']$/g, "")];
    }),
);
const token = env.SANITY_API_WRITE_TOKEN;
if (!token) {
  console.error("SANITY_API_WRITE_TOKEN is empty in .env.local. Create one with Editor permissions at sanity.io/manage → API → Tokens.");
  process.exit(1);
}
const client = createClient({
  projectId: env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: env.NEXT_PUBLIC_SANITY_API_VERSION ?? "2026-09-05",
  token,
  useCdn: false,
});

// ── inputs ─────────────────────────────────────────────────────────────
const chapters = JSON.parse(fs.readFileSync(path.join(folder, "explainer", "content", "chapters.json"), "utf8"));
const upload = path.join(folder, "web-upload");
const duration = (file) =>
  Math.round(
    Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", file], { encoding: "utf8" }).trim()),
  );

const robot = await client.fetch(`*[_type == "robot" && slug.current == $slug][0]{ _id, name }`, { slug: robotSlug });
if (!robot) {
  console.error(`No robot with slug "${robotSlug}".`);
  process.exit(1);
}
console.log(`Attaching ${chapters.length} chapters to ${robot.name} (${robot._id})`);

for (const ch of chapters) {
  const video = path.join(upload, `${ch.id}.mp4`);
  const poster = path.join(upload, `${ch.id}-poster.jpg`);
  if (postersOnly) {
    if (!fs.existsSync(poster)) {
      console.log(`  skip ${ch.id}: no ${path.relative(folder, poster)}`);
      continue;
    }
    process.stdout.write(`  ${ch.id}: uploading poster… `);
    const asset = await client.assets.upload("image", fs.createReadStream(poster), {
      filename: `${robotSlug}-code-explainer-${ch.id}-poster.jpg`,
    });
    await client
      .patch(`codeChapter-${robotSlug}-${ch.number}`)
      .set({ poster: { _type: "image", asset: { _type: "reference", _ref: asset._id } } })
      .commit();
    console.log("done");
    continue;
  }
  if (!fs.existsSync(video)) {
    console.log(`  skip ${ch.id}: no ${path.relative(folder, video)}`);
    continue;
  }
  process.stdout.write(`  ${ch.id}: uploading video… `);
  const videoAsset = await client.assets.upload("file", fs.createReadStream(video), {
    filename: `${robotSlug}-code-explainer-${ch.id}.mp4`,
    contentType: "video/mp4",
  });
  let posterAsset = null;
  if (fs.existsSync(poster)) {
    process.stdout.write("poster… ");
    posterAsset = await client.assets.upload("image", fs.createReadStream(poster), {
      filename: `${robotSlug}-code-explainer-${ch.id}-poster.jpg`,
    });
  }
  await client.createOrReplace({
    _id: `codeChapter-${robotSlug}-${ch.number}`,
    _type: "codeChapter",
    robot: { _type: "reference", _ref: robot._id },
    number: ch.number,
    title: ch.title,
    subtitle: ch.subtitle,
    durationSeconds: duration(video),
    video: { _type: "file", asset: { _type: "reference", _ref: videoAsset._id } },
    ...(posterAsset ? { poster: { _type: "image", asset: { _type: "reference", _ref: posterAsset._id } } } : {}),
  });
  console.log("done");
}
console.log("Finished. The site picks this up on its next revalidation (or a redeploy).");
