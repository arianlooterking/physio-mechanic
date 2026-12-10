# The website of Dr. Leila Pourzebarjad

Her own site and her working desk: a 3D anatomy **atlas**, **clinical tests** (special tests with their
evidence and a live nomogram, decision rules, outcome scales, normal range of motion), **exercise programs**
(an illustrated library, a builder and a patient handout in the patient's language), **case studies**, a
**lab** of small biomechanics simulations, a **journal** for her notes and articles, a door to
**Biomana** (the course app at the repo root), and her **private desk** (Google sign-in for her alone:
requests to Claude, notes, saved exercise programs).
Physiotherapists and students visit it; she uses it every day and says what should come next.
Claude builds and maintains it.

## Rules
- **Never invent facts about Dr. Pourzebarjad**: no biography, degree, clinic, city, photo, quote or contact
  detail, and nothing written in her voice, unless she or Arian gave it. What we know lives in
  `src/site/site.ts` (`PERSON`); empty fields are simply not shown. Ask.
- **Three languages, always together**: Persian (`fa`, right-to-left, the default), Turkish (`tr`), English (`en`).
  Every word goes through a dictionary in `src/i18n/dict/<area>.ts` made with `defineDict({ en, fa, tr })`;
  English is the type reference. Numbers through `num(lang, n)`, dates through `date(lang, iso)`, links
  through `href(lang, 'path/')`. Persian uses ی and ک (never ي ك), half-spaces and «هٔ». Turkish copy has not
  been read by a native speaker yet.
- **Clinical and anatomical content must be correct and sourced.** If unsure, leave it out and ask.
  The lab's models are checked against Nordin and Frankel, *Basic Biomechanics of the Musculoskeletal
  System*, 4th ed.; Arian's private copy of that book must never be copied into the repo or quoted at length.
- **The anatomy data has licences** (BodyParts3D: CC BY 4.0; Z-Anatomy nerves: CC BY-SA 4.0). Keep
  `public/atlas/ATTRIBUTION.md` and the credits page true whenever the data or how it is prepared changes.
- **Static, except `/api/*`.** Astro builds plain files into `dist/`, served by Cloudflare static assets without
  running code. Only `/api/*` runs the Worker (`worker/`, `run_worker_first` in `wrangler.jsonc`): the private
  desk's API and its one SQLite Durable Object. No request leaves the site at runtime (CSP in
  `public/_headers`), except the desk page, which loads Google's sign-in button and nothing else.
- **The desk is hers.** Only the addresses in the Worker secret `DESK_EMAILS` sign in; never write her address
  (or any secret) in this public repository. Her notes may be clinical: the page asks her not to write patients'
  names; never copy desk content into the repo, a PR or a log.
- **It has to look made, not generated.** Read `src/styles/global.css` and the landing page before
  designing anything. Tokens only, no new colours; full-bleed colour blocks (`.night`, `.paper`, `.saffron`);
  big type, hairlines, few boxes; logical properties so right-to-left just works; quiet motion that respects
  `prefers-reduced-motion`. Look at every page you touch in `fa` and `en`, desktop and phone, before pushing.

## Where things are
| Area | Pages | Code and words |
| --- | --- | --- |
| Landing | `src/pages/[lang]/index.astro` | scroll timeline `src/site/stage.ts`, plate labels `src/site/plate.ts`, `src/i18n/dict/home.ts` |
| Atlas | `src/pages/[lang]/atlas/` | renderer `src/atlas/engine.ts`, explorer `src/atlas/explorer.ts` (+ `camera`, `search`, `hash`, `quiz`, `structures`), names `src/atlas/names.ts` and `src/atlas/glossary/{fa,tr}.json`, `dict/atlas.ts` |
| Lab | `src/pages/[lang]/lab/` | model `src/lab/elbow.ts`, drawing `elbow-figure.ts`, chart `elbow-chart.ts`, page script `elbow-sim.ts`, `dict/lab.ts` |
| Journal | `src/pages/[lang]/journal/` | notes in `src/content/journal/<slug>/<lang>.md`, helpers `src/site/journal.ts`, type `src/styles/prose.css`, `dict/journal.ts` |
| Clinical tests | `src/pages/[lang]/tests/` (`[test]`, `rules/[rule]`, `scales/[scale]`, `rom`) | data with sources in `src/clinic/data/*.ts` (types `src/clinic/types.ts`), order and helpers `src/clinic/catalog.ts`, Bayes `probability.ts`, nomogram `nomogram.ts` + `nomogram-ui.ts`, scoring `scoring.ts`, `dict/tests.ts` |
| Exercise programs | `src/pages/[lang]/exercises/` (library + builder, `handout`) | exercises `src/clinic/data/exercises.ts`, figures `src/clinic/figure/` (rig, props, one pose per exercise), program code and dose wording `src/clinic/program.ts`, `dict/exercises.ts` |
| Case studies | `src/pages/[lang]/cases/` | cases `src/clinic/data/cases.ts`, player state `src/clinic/case-player.ts`, `dict/cases.ts` |
| Private desk | `src/pages/[lang]/desk/` | page logic `src/desk/app.ts`, API calls `client.ts`, pure helpers `format.ts`, the contract with the Worker `types.ts`; Worker `worker/` (`api.ts` routes, `auth.ts` Google sign-in and cookies, `desk-data.ts` storage logic, `desk-object.ts` the Durable Object); `dict/desk.ts`; Claude's side `scripts/desk-inbox.mjs` |
| Credits | `src/pages/[lang]/credits.astro` | `dict/credits.ts`, `public/atlas/ATTRIBUTION.md` |
| Shared | `src/layouts/Base.astro`, `src/components/` | `dict/common.ts`, the list of tools on the desk in `src/site/site.ts` (`TOOLS`) |

Design in one breath: the palette is the anatomist's colour code, which is also a Persian miniature's
(lapis night, ivory bone, madder muscle, saffron nerve, one peridot accent); one typeface, Estedad, for all
three languages, with Bodoni Moda italic kept for a single job, Latin anatomical names and symbols
(`.latin`, `.aside`, `--font-plate`); the signature is the anatomical figure that is taken apart, muscle then
nerve then bone, as the landing page scrolls. Behind every surface lies the living ground
(`src/site/ground.ts`): slow fibres with an impulse running along a few of them, drawn by one small WebGL
program into a window-fixed canvas clipped to each surface. A reading or working surface asks for less of it
with `data-ground="quiet"`, or none with `data-ground="off"`. Estedad's tabular figures are too wide, so
numbers are proportional (`.num`).

Clinical content rules: every number has a source the page links (DOI or PubMed); no questionnaire text
that is under copyright (scales show item counts and scoring, not the items); a figure computed here rather
than reported by the source is marked with an asterisk. A new exercise needs its words in three languages, a
pose in `src/clinic/figure/poses.ts` (the tests fail without one) and `perSide` if it is done one side at a time.

## Everyday jobs
**Add a journal note.** Make `src/content/journal/<slug>/` and add `fa.md`, `tr.md`, `en.md` (a language
without its file has no page for that note). Front matter: `title`, `summary` (the standfirst),
`date: YYYY-MM-DD`, `author: leila` (her own writing, only what she gave us) or `author: site`,
`draft: true` while unfinished. Plain Markdown; Latin names inside Persian text go in `<bdi>`. The list,
the home page and `/<lang>/journal/feed.xml` update on build.

**Add a simulation.** A pure, tested model in `src/lab/<name>.ts` (state the assumptions in the file and
on the page, check the numbers against the book and cite printed pages), a page in
`src/pages/[lang]/lab/<name>.astro`, words in `dict/lab.ts`, and move its entry on the lab's front page from
"in preparation" to live. Next in line: standing on one leg (hip), the patellofemoral joint in a squat,
lifting and the lumbar spine.

**Add a tool to the desk.** Add it to `TOOLS` in `src/site/site.ts`, its name and line to `desk.items` in
`dict/home.ts` (and `nav` in `dict/common.ts` if it is in the navigation), and build its pages under
`src/pages/[lang]/<path>/`. Mark it `live` only when it works in every language it lists.

**Correct a structure's name.** Edit `src/atlas/glossary/fa.json` or `tr.json` (key = the English name in
lower case without the side). `src/atlas/glossary/REVIEW.md` lists the choices a physiotherapist should
confirm first. Both glossaries are a first draft until she has reviewed them.

**Rebuild the atlas files.** `public/atlas/` is generated by `scripts/build-atlas.mjs` from the packed
BodyParts3D meshes of github.com/ashemag/human-atlas and the Z-Anatomy nerve supplement of
github.com/llm-junkie/ha (fetch their `models/*.bin.gz` and manifests from raw.githubusercontent.com; the
sources are not kept in this repo). It sorts structures into three layers, welds, simplifies and packs them
in the PZB1 format (`src/atlas/codec.ts`). Two sets: `figure` (landing page, about 1 MB) and `atlas`
(explorer, about 2.4 MB). If the selection or the processing changes, update ATTRIBUTION.md and the note
"How the atlas was made".

**Answer her requests.** A scheduled cloud run does this every evening (Tehran time) in the cloud environment
`physio-mechanic`, where the token is a network secret for the site's host and never reaches the session; on the
computer that deploys it lives in `hub/.agent-token` (gitignored). `node scripts/desk-inbox.mjs` lists the open
requests, oldest first, with the page or note each is about. Mark one `seen` or `working` when you start, do the work on the branch, deploy, then answer with what
you did and a link: `node scripts/desk-inbox.mjs --answer <id> --status done --text "…"`. Use `question`
when you need her answer, and write in the language she wrote in. Her replies arrive on the same request.
The page polls every minute, so an answer shows up while she has the desk open.

## Check before every push
`npm run verify` = `astro check` + `astro build` + `vitest run`. The tests cover: every dictionary (same keys
and placeholders in three languages, no Arabic letters in Persian), every built page (lang, dir, every
internal link and asset resolves), the mesh codec, the plate labels and glossary against the atlas files,
the elbow model against the book's worked example, the journal helpers. CI runs the same on every PR that
touches `hub/`. Then look at the pages: `npx astro preview`, and Playwright with Chromium is enough to render
the 3D (SwiftShader).

`npm run preview:files` writes `dist-preview/`, a copy with only relative addresses, for previews served as
plain files.

## Deploy
Cloudflare static assets plus a small Worker for `/api/*`, Worker name `pourzebarjad` (address
`https://pourzebarjad.don-aasd.workers.dev`): `npm run deploy` (verify, then `wrangler deploy`), run on Arian's
computer where wrangler is signed in. The desk needs three Worker secrets, set once with
`npx wrangler secret put NAME`: `SESSION_SECRET` and `AGENT_TOKEN` (random, 32+ characters) and `DESK_EMAILS`
(her Gmail). Without them the desk answers "not switched on yet" and the rest of the site is unaffected.
Her data lives in the Durable Object `Desk` (SQLite, with Cloudflare's 30-day point-in-time recovery).
Google sign-in uses the "Fahmana web" OAuth client (Google Cloud project `fahmana`), shared with Fahmana and
Biomana; the site's address is one of its Authorized JavaScript origins. A new domain must be added there too.
Locally: `npx wrangler dev` after `npx astro build`, with the three secrets in `hub/.dev.vars`.
Arian asked for the public link on 2026-12-08. Until Dr. Pourzebarjad has read the site, `public/_headers`
sends `X-Robots-Tag: noindex` so that search engines leave it alone; remove that line when she approves.
No domain of its own yet.

## Open questions for Arian and Dr. Pourzebarjad
- The Persian spelling of her name on the site (now «لیلا پورزبرجد») and how she wants to be titled.
- Her own words for the site: role, a short biography, photo, contact, links. Until then the site says nothing.
- Domain (then add it to the Google client's origins).
- Review of the Persian and Turkish anatomical names, and a native read of the Turkish copy.
