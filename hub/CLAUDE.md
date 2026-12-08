# Physio Hub (هاب فیزیوتراپی · Fizyo Hub)

A trilingual hub for physiotherapists, curated by Dr. Leila Pourzebarjad. Biomana (the repo root) is one tool inside it.
The hub is built and maintained by Claude; Dr. Pourzebarjad says each day what should come next.

## Rules
- Three languages, always together: Persian (`fa`, RTL, default), Turkish (`tr`), English (`en`).
  Never ship a string in one language only. English (`src/i18n/en.ts`) is the reference; `fa.ts` and `tr.ts` must match its keys.
- Persian text uses Persian ی and ک, never Arabic ي / ك. Turkish copy should be checked by a native speaker before launch.
- Never invent facts about Dr. Pourzebarjad (credentials, clinic, contact details). Ask.
- Clinical content must be correct and sourced; if unsure, leave it out and ask.
- The site is fully static (Astro → `dist/`, served by Cloudflare static assets, no Worker script). Keep it that way unless a feature truly needs a server; if it does, add it as its own Worker or route, not inside the hub build.

## Adding a tool
1. Add an entry to `src/features/registry.ts` (order = position on the dial and in the grid).
2. Add `features.<id>.name` and `.summary` to all three dictionaries.
3. Internal tool: pages go in `src/pages/[lang]/<id>/` using `layouts/Base.astro` with `path="<id>/"`.
   External tool: set `href` to its URL and `langs` to the languages it really supports.
4. Flip `status` to `live` only when the tool works in every language it lists.

## Check before every push
`npm run verify` (astro check + build + vitest). Tests cover dictionary parity, placeholders, lang/dir on every page,
broken internal links and the security headers. CI runs the same on every PR touching `hub/`.

## Design
Tokens live in `src/styles/global.css`. Signature: the goniometer dial (`components/Dial.astro`), each tool is a mark,
the cyan arc is the live share, the pink needle rests on the newest live tool and swings to a card on hover; mirrored in Persian.
Fonts (self-hosted via @fontsource): Estedad for Persian, Readex Pro (wght + HEXP width axis) for Latin/Turkish, JetBrains Mono for degree labels.
Palette: paper #f2f5f4, ink #13222b, cyan #0796b5 (text: #05697f), pink #e0457b (text: #ad2758), line #cfd9da.

## Deploy
Cloudflare: `npm run deploy` (verify, then `wrangler deploy`), Worker name `physio-hub`. Not deployed yet; domain not chosen.
