# Panchangam PDF core — project rules

Standalone generator for the 2027 Vedic / Telugu Panchangam report PDF.
**Out of scope for now:** database, auth, payments, user accounts, queues. Do not add them here.

## Stack
Node 20+, TypeScript (strict), `tsx` to run, Playwright Chromium for HTML→PDF, Handlebars for templating.

## Architecture (keep it modular)
- `src/types/report.ts` — the data contract. Change it first, then everything else follows.
- `src/data/mock-chart.json` — mock input. All user-facing prose is a `LocalizedText` (en/te/hi/ta).
- `src/astro.ts` — pure functions (sign, nakshatra, pada, house, dignity). No I/O.
- `src/i18n.ts` — UI labels and name tables. Add a language here + in `LANGS` + `fonts.ts`.
- `src/view-model.ts` — turns data + language into flat, ready-to-print strings. **Templates stay dumb.**
- `src/chart-svg.ts` — South / North Indian chart SVG.
- `src/fonts.ts` — font CSS (embedded base64 by default, Google Fonts link optional).
- `src/templates/report.html` — the 7-page A4 template (gold frame, corner ornament symbol). Shared pieces live in `src/templates/partials/` (`frame`, `head`, `foot`), auto-registered by the generator.
- `src/generate-pdf.ts` — CLI + `generateReportPdf()` API.
- `src/engine/` — person details → `ReportData`: `ephemeris.ts` (astronomy-engine, Lahiri, lagna, ingresses, timezones), `panchang.ts`, `dasha.ts`, `predict.ts` (monthly ratings), `content.ts` + `lore.ts` + `names.ts` (4-language text), `facts.ts` + `content-facts.ts` (planetary cause/effect/timing lines, month notes, deep dive; all computed from the chart), `places.ts` (offline city search for `/api/places?q=`), `build-report.ts` (`buildReport(PersonInput)`).
- `src/server/` — outer layer: `index.ts` (http server) + `form.html` (plain intake form, served at `/classic`).
- `src/site/` — the website: static vanilla JS (`index.html`, `site.css`, `site.js`, `questions.json`, `fonts/`), no build step. One question per screen, adaptive flow (`computeFlow` in `site.js`), last step = birth details form. Served by the server from an allow-list of files; `/` is the site.

## Mock-first workflow
1. Edit `mock-chart.json` / the types, run `npm run typecheck`.
2. `npm run generate:en` and `npm run generate:te` (then `hi`, `ta`, or `generate:all`).
3. Open `out/report-<lang>.pdf` and check all 7 pages. Never build features against a real backend yet.
4. A missing translation must fail loudly (`validateReport`), never fall back silently.

## Print CSS rules
- `@page { size: A4; margin: 14mm; }`; each `.page` is one A4 content box (182mm × 268mm), `break-after: page`, last page `auto`.
- Always `-webkit-print-color-adjust: exact; print-color-adjust: exact;` or backgrounds vanish in the PDF.
- Use `page.pdf({ preferCSSPageSize: true, printBackground: true })`.
- Pages are fixed-height with `overflow: hidden`; the generator warns if any page's content overflows. Shorten text or tighten CSS — do not let content spill past page 7 (`TOTAL_PAGES` in view-model.ts).
- No `position: fixed`, no viewport units, no JS-driven layout.

## Multi-language font safety
- Latin: Noto Sans. Telugu: Noto Sans Telugu. Devanagari: Noto Sans Devanagari. Tamil: Noto Sans Tamil.
- Fonts are embedded as base64 `@font-face` from `@fontsource/*` (Google Fonts files) so rendering is offline and deterministic. `--fonts=google` switches to `<link>` tags.
- Always `await document.fonts.ready` before `page.pdf()`; the generator also fails if any `FontFace` errored.
- Avoid symbol/emoji characters in text (no ●, →, ✦, astro glyphs). Draw ornaments with CSS/SVG. Indic text needs generous `line-height` (see `--lh`).
- Keep digits Latin (0-9) in all languages for Panchangam readability.
- Translations were drafted by an AI: have a native reader review te/hi/ta before shipping to customers.

## Code style
Strict TS, no `any`, small pure functions, no globals. Validate input at the edge (`validateReport`).

## Local Chromium
`npm run setup` installs Playwright's Chromium. To use another binary set `CHROMIUM_PATH` (and optionally `CHROMIUM_ARGS`, space separated, e.g. `--no-sandbox` inside containers).

## Page plan (7 pages)
1 blessing + cover + birth profile/chart + Subha Suchanalu & Vaaralu · 2 birth panchangam, planets, Rashi Phala · 3 Saturn+Jupiter timeline (period, houses from Moon, combined effect), Rahu/Ketu/dasha, 12-month heat strip + how to read the scores · 4 career, finances · 5 health, relationships, love (21+ only) · 6 month-by-month notes (each with its own Saturn/Jupiter state, Sun sign change, festival) · 7 deep dive for the quiz's primary concern (if answered), auspicious dates, remedies (always last), disclaimer.

## Content rules
- Blessing (ॐ, गुरुभ्यो नमः, Lalitha slokam, 2 lines) is fixed Devanagari for every language, set in `i18n.ts` (`BLESSING`). Never translate or alter it.
- Love/intimacy section is shown only if the person is 21+ (`ADULT_AGE` in `astro.ts`). Under 21 it is omitted and the page count stays 7. Test with `--as-of=YYYY-MM-DD`. Keep the tone tasteful, non-explicit.
- Rashi Phala (Aadayam/Vyayam/Raja Pujyam/Avamanam) values are PLACEHOLDERS (`isPlaceholder: true`) until real Ugadi Panchangam figures are supplied.
- Each outlook category has `monthly` ratings (12 values, 1–5); best months = rated 4+.

## Using it as a module
Entry point `src/index.ts` (package `main`/`exports`). `renderPanchangamPdf(data, lang, opts)` validates, renders and returns `{ pdf, html, pages, warnings }`; `renderPanchangamPdfs(data, langs)` shares one browser; `generateReportPdf(browser, …)` for batches. Consumers import `ReportData` from the same entry. Verify with `npm run smoke`. Install elsewhere as a local dependency (`npm i ../panchangam-pdf`); the consumer needs `tsx` or a TS build step.

## Website (quiz → PDF)
- English only for now; the question bank is `src/site/questions.json` (all text in one place, so other languages can follow). 6 steps: 5 questions + details form. Every question has "Prefer not to say". Flow (`computeFlow` in `site.js`): focus, age, `<focus>.decision`, second, practice. Plain everyday English; keep helper text to one short line.
- Removed on purpose: month, mood ("how are you feeling"), situation, holdback, chart-style selector. They never changed the report. The API still accepts `keyMonth`/`mood` for old clients.
- Under-21 never sees love: choosing love + age under 21 switches the flow to family, with a short explanation. The teaser and deep dive also skip love under 21.
- The browser posts the details plus `answers` to `/api/report?format=summary` (teaser) and `/api/report` (PDF) in parallel. `answers` are strictly validated (`validateAnswers` in `build-report.ts`) and only change emphasis: "For you" tag, deep dive, number of remedies. They never change the astrology.
- Teaser (`result()` in `site.js`, data from `summarize()` in `src/engine/summary.ts`): a facts row (Zodiac sign / Moon sign / Birth star) and 3 swipeable cards: (1) strongest window or life area, (2) Jupiter (else Saturn) helpful stretch tied to the Zodiac sign and Moon sign, (3) what is inside the 7-page report with the "Get my full report" button. There is no payment: the button opens the free PDF. Teaser text is English only.
- Naming: the lagna is shown as "Zodiac sign" (te/hi/ta: లగ్న రాశి / लग्न राशि / லக்ன ராசி). Never print "Rising sign". The calculation is unchanged.
- Chart style is never asked. `detectChartStyle()` in `src/engine/chart-style.ts` picks South Indian for Andhra Pradesh, Telangana, Tamil Nadu, Karnataka, Kerala (and Puducherry), North Indian for other Indian states and everywhere else. It reads the state from the last part of `placeName`; free-typed places fall back to a south-India coordinate box. An explicit `chartStyle` in the API body still wins.
- Never use `innerHTML` with user or answer text in `site.js`; text goes through `textContent`. CSP is `script-src 'self'`.
- Test: `npm run serve`, open `/`, run the whole quiz at phone, tablet and desktop sizes, swipe all 3 teaser cards, open the PDF.

## Outer layer (person → PDF)
- `npm run serve` (PORT, HOST env; default 127.0.0.1:3000). `POST /api/report` takes JSON `{language, name, gender, birthDate, birthTime, placeName, latitude, longitude, timeZone, chartStyle?, contact?}` (`chartStyle` is optional and auto-detected from the place) and returns the PDF; `?format=json` returns the computed `ReportData`.
- Limits: name ≤ 40 chars, place ≤ 36 chars (longer text overflows page 1 in Tamil), body ≤ 16 KB, 10 requests/min per address, 2 PDFs rendered in parallel.
- `contact` (email/phone) is validated and dropped: never stored, logged or printed. Add delivery later in a separate module.
- Chart accuracy: Lahiri ayanamsa (linear model), mean node for Rahu, Moon/planets from astronomy-engine. Verify with `npm run check:engine` after touching `src/engine`.
- Predictions are rule-based from transits (Moon-based gochara) and dasha; text lives in `content.ts`. All te/hi/ta text is AI-drafted and needs native review.
- Festival dates use tithi at a fixed Hyderabad reference (sunrise/midday/evening/night per festival); verify against a printed Panchangam before shipping.
- Rashi Phala stays a flagged placeholder until `src/data/rashi-phala-2027.json` is filled with real Ugadi Panchangam values (one entry per Moon sign).
- Person names and places are printed as typed in every language (no transliteration yet).

## Predictions: cause, effect, timing (pages 3-7)
- Every outlook card prints one planetary line (position + combined effect + exact dates), the cause of its own houses (Rahu/Ketu, Mars, dasha lord) when it agrees with the rating, `When it eases` (the ingress or antardasha date that lifts the score, computed by comparing two month samples), and `Within your control`. Only claims the engine can compute are printed; if the hard stretch runs to year end the text says so and does not promise relief.
- Houses are counted from the Moon sign (Saturn/Jupiter/Sun gochara) or lagna (Rahu/Ketu); the section headings say which. Short form "house N" keeps Tamil/Telugu inside the page.
- `scoreAt()` in `predict.ts` returns the score plus language-neutral `Reason[]`; `facts.ts` turns reasons into sentences. Ratings are unchanged by wording. Scores print strictly as `N/5` (integer); rating dots are one inline SVG.
- Month notes are built from facts (slow-planet state or its end date, Sun Sankranti and its house, area to go gently with, relief month, festival). No fixed per-rating sentences.
- Deep dive (`personal.deepDive`, page 7) is created only when the quiz answered a primary concern; the quiz decision id picks the action step. Under 21 it is never shown for love.
- A hand-written mock (`mock-chart.json`) is now generated from the engine for the sample person; regenerate it with the same call if the report shape changes.

## City search
`GET /api/places?q=` (own limit 240/min per address) searches an offline index of ~197k places (country-state-city + all-the-cities + cities.json + `src/data/places-extra.json`), built at server start (~5 s, ~460 MB). Results carry `placeName` (<= 36 chars), latitude, longitude and IANA time zone (tz-lookup); the website fills the form from them. Villages missing from the index use the manual coordinates fields. Add missing towns to `places-extra.json`.
