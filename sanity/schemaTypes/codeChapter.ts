import { defineField, defineType } from "sanity";

/**
 * One chapter of a robot's code explainer — the narrated video series that
 * walks new programmers through how that season's robot code is organised.
 *
 * Tied to a robot rather than being a free-floating list, because the series
 * explains one machine's code: Drakos's subsystems, Drakos's shot cycle. When a
 * later robot gets its own series, its chapters hang off that robot and the
 * two never mix.
 *
 * Chapter order is the `number` field, not drag-and-drop: the videos say
 * "chapter three" out loud and end with "up next, chapter four", so the order
 * is baked into the content and a number is the honest way to store it.
 */
export default defineType({
  name: "codeChapter",
  title: "Code explainer chapter",
  type: "document",
  fields: [
    defineField({
      name: "robot",
      title: "Robot",
      type: "reference",
      to: [{ type: "robot" }],
      description: "Whose code this chapter explains.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "number",
      title: "Chapter number",
      type: "number",
      validation: (r) => r.required().integer().min(1),
    }),
    defineField({ name: "title", title: "Title", type: "string", validation: (r) => r.required() }),
    defineField({
      name: "subtitle",
      title: "One-line summary",
      type: "string",
      description: "Shown under the title in the chapter list.",
    }),
    defineField({
      name: "video",
      title: "Video",
      type: "file",
      options: { accept: "video/mp4" },
      description:
        "MP4 with narration and burned-in captions. Played with its own controls and " +
        "sound, never autoplayed or looped.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "poster",
      title: "Poster frame",
      type: "image",
      description: "Shown in the chapter list and before play.",
    }),
    defineField({
      name: "durationSeconds",
      title: "Length (seconds)",
      type: "number",
      description: "Shown as m:ss in the chapter list. Sanity does not read this from the file.",
    }),
  ],
  orderings: [{ title: "Chapter", name: "numberAsc", by: [{ field: "number", direction: "asc" }] }],
  preview: {
    select: { number: "number", title: "title", robot: "robot.name" },
    prepare: ({ number, title, robot }) => ({
      title: `${number ?? "?"}. ${title ?? "Untitled"}`,
      subtitle: robot ? `${robot} code explainer` : undefined,
    }),
  },
});
