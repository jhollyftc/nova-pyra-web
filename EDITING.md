# Editing the site

All content lives in **Sanity**. You edit it in a browser, publish, and the site updates —
no code, no terminal, no deploy.

## The editor

**https://nova-pyra-web.vercel.app/studio**

Sign in with the Sanity account you were invited with. It works on a phone, though a laptop is
easier for anything with photos.

Nothing is live until you publish — drafts are private, so it is safe to start something and come
back to it.

Published changes appear **within 15 minutes**. To make them appear in seconds instead, wire up the
webhook once — see below.

### Making publishes instant (one-time, 2 minutes)

At [sanity.io/manage](https://sanity.io/manage) → the project → **API** → **Webhooks** → Create:

| Field | Value |
|---|---|
| Name | `Revalidate website` |
| URL | `https://nova-pyra-web.vercel.app/api/revalidate` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| HTTP method | POST |
| API version | `v2021-03-25` |
| Secret | the value of `SANITY_REVALIDATE_SECRET` in Vercel → Settings → Environment Variables |

The endpoint rejects anything without a valid signature, so the secret has to match exactly. Until
this exists the site still updates, just on the 15-minute window.

**Why the window is 15 minutes and not 1:** every time it expires, the next visitor's page load
re-runs that page's Sanity queries. A full render of the site costs 42 queries, and the free plan
allows 250,000 a month — so a 1-minute window could be exhausted by search-engine crawlers alone.
The webhook removes the trade-off entirely: instant publishes *and* near-zero query usage.

## What lives where

The Studio's left-hand menu is grouped by what you are trying to do, not by how the data is stored.

| To change… | Go to |
|---|---|
| Add an outreach event, with photos | **Outreach → Events** |
| People reached, volunteer hours, schools | **Outreach → Totals** |
| Write a season update | **Outreach → Season updates** |
| Add or edit a sponsor, upload a logo | **Sponsors → Sponsor list** |
| Sponsorship pitch, tier benefits, contact email | **Sponsors → Pitch & tier benefits** |
| Add a competition result | **Competition → Results** |
| Season goals, the challenge, our strategy | **Competition → Seasons** |
| Start a new season (see below) | **Competition → Seasons** |
| Awards | **Competition → Awards** |
| Robot specs, strategy, match clips | **The robot → Robots by season** |
| A subsystem's description or marker position | **The robot → Subsystems** |
| Design evolution entries | **The robot → Design evolution** |
| Design cycle, engineering portfolio PDF | **Engineering → Process & portfolio** |
| Problem → solution cards | **Engineering → Problem → solution** |
| Test data charts | **Engineering → Test data** |
| Students and mentors | **The team → People** |
| Founding story, values, subteams, partners | **The team → Story, values & partners** |
| Team timeline | **The team → Timeline** |
| Team name, tagline, logo, social links | **Site settings** |
| **Any section heading or intro line** | **Section headings** |

Every field has a description under it explaining what it is for. Read those first.

## Writing a season update

**Outreach → Season updates.** Build notes, competition recaps, outreach reports —
anything the team wants to say in its own words. This is the only part of the site that
is writing rather than filling in fields, and it is what makes the site look current: a
visitor can tell at a glance whether something was posted this week or last spring.

The title, the date and a slug are all that is required. An excerpt is worth writing —
it is what shows on the listing and in the preview when someone shares the link. A cover
image makes the card much stronger. Photos dropped into the body should get alt text
describing what they show, because some visitors are reading the page rather than seeing
it.

**Updates does not appear in the site menu until the first one is published.** That is
deliberate — a menu item leading to an empty page looks worse than no menu item. Publish
one and the link appears, the newest post shows on the front page, and posts start
appearing in the sitemap for Google.

## Rolling over to a new season

Seasons are documents, one per game, so starting a new one archives the old one rather
than overwriting it. Last season's record, results and robot stay on the site — they just
get labelled with the season they belong to.

1. **Competition → Seasons → new document.** Fill in the game name, the season years and
   the kickoff date. Tick **This is the current season**, and untick it on the old one.
2. **The robot → Robots by season → new document.** Name it (TBD is fine until the team
   picks one), set the season, tick **Current**, untick it on last year's robot.
3. Write **The challenge** and **Our strategy** when the team has read the manual. Leave
   them empty until then — those sections do not appear on the site until they have
   something in them, so an empty season looks early rather than broken.
4. Add competitions under **Competition → Results** as they get scheduled, set to
   **Upcoming**. Fill in the rank and record after each one and switch it to **Completed**.

What the site does in the meantime: the front page counts build-season days from the
kickoff date, shows the next thing on the calendar with a countdown, and reports the robot
as "In design" until it has specs or subsystems. `/robot` keeps showing the most recent
robot there is actually something to say about, under its own season heading, so the
showpiece page never goes blank.

## Things worth knowing

**Section headings are editable.** Every "eyebrow / heading / intro" block above a
section — "Problem → Solution · What went wrong, and what we did · The failures are the
interesting part…" and the ~38 others — lives under **Section headings**. Clearing a field
restores the original wording rather than leaving a blank, so it is safe to experiment.

Some headings contain a placeholder in braces, like `{n}` or `{robot}`. Those are numbers
the site works out as it renders — the student count, the current robot's name. Keep them
where you want the value; delete them if you do not. An unfilled placeholder is removed,
never printed as literal text.

**The hero's record and Worlds rank are not typed anywhere.** They are added up from
**Competition → Results**. Add an event with its win-loss-tie record and the front page updates
itself.

**Students are listed by first name only** — "Hailey". **Adults get a title** — "Mr. Smith",
"Ms. Amy" (Mr., Ms., Mrs. or Dr., then one name). The editor will refuse a student surname or
last initial, and an adult without a title. This is deliberate: it is a public site and most of
the team are minors.

**To reorder anything, drag it.** Sponsors, people, awards, subsystems, results, timeline
entries, robots and the engineering cards are drag-and-drop lists — grab a row and move it. There
are no position numbers to keep track of, and inserting something in the middle does not renumber
everything else.

Outreach events, season updates and section headings are deliberately not draggable: they sort by
date or by which section they belong to, which the CMS already knows.

**Photos are resized automatically.** Upload straight from a phone; the site serves a correctly
sized, modern-format version. You do not need to shrink anything first.

**Sponsor logos sit on a dark tile with no white box behind them.** So:

- Best: ask the sponsor for a **transparent PNG** or an **SVG**.
- If all you have is a logo on a white background, clean it first:
  ```bash
  node scripts/clean-logo.mjs path/to/logo.jpg
  ```
  That writes `logo-clean.png` beside it — upload that. It removes the background without
  punching holes in white lettering inside the logo, trims the empty margin, and warns if the
  result is too dark to read on the tile.

**The 3D models are not in the CMS.** They are large files that change once a season and live in
`public/` — replacing one is a code change.

## Adding someone to the editor

sanity.io/manage → your project → **Members** → Invite.

Be aware of a real limitation: on Sanity's **free plan there are only two roles, Administrator and
Viewer**. Viewer is read-only, so anyone who needs to edit *anything* has to be an Administrator,
and can therefore change *everything*. The grouped menu is a convenience, not a lock.

In practice: invite people you trust, and rely on the safety nets — every document keeps its full
history, so any change can be reviewed and reverted. If you later need "students can only edit
their own profile", that requires Sanity's paid Growth plan.

## Backing up

Worth doing once a season, and before anything risky:

```bash
npx sanity dataset export production backup.tar.gz
```

## For developers

Code changes still go through git:

```bash
npm run dev            # http://localhost:3000
npm run build          # must pass before pushing
npm run check:assets   # against a running server; catches broken images
git push               # deploys automatically, ~1 minute
```

`--webpack` is required on both dev and build — see the README for why.

Content is read only through `lib/content.ts`, which is the single boundary between the site and
Sanity. Nothing else queries the CMS directly; keep it that way.
