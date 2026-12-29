# Panchangam PDF core — project rules

Standalone generator for the 2027 Vedic / Telugu Panchangam report PDF.
**Out of scope for now:** database, auth, user accounts, queues. Do not add them here. Payments (Cashfree) are in scope since the checkout release, but stay database-free (see "Payments and access").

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
- `src/engine/` — person details → `ReportData`: `ephemeris.ts` (astronomy-engine, Lahiri, lagna, ingresses, timezones), `panchang.ts`, `dasha.ts`, `predict.ts` (monthly ratings), `content.ts` + `lore.ts` + `names.ts` (4-language text), `facts.ts` + `content-facts.ts` (planetary cause/effect/timing lines, month notes, deep dive; all computed from the chart), `area-insight.ts` + `content-area.ts` (pages 4-5: natal foundation, 2027 timing, guidance per area), `calendar.ts` + `content-months.ts` (month sky events: Mars/Venus/Mercury ingresses, Mercury retrograde, new/full moons), `muhurtham.ts` (favourable dates, page 7), `places.ts` (offline city search for `/api/places?q=`), `build-report.ts` (`buildReport(PersonInput)`).
- `src/server/` — outer layer: `index.ts` (http server), `pages.ts` + `business.json` (compliance pages) + `form.html` (plain intake form, served at `/classic`).
- `src/site/` — the website: static vanilla JS (`index.html`, `site.css`, `site.js`, `i18n.js`, `legal.js`, `i18n/{en,te,hi,ta}.json`, `questions.json`, `fonts/`), no build step. One question per screen, adaptive flow (`computeFlow` in `site.js`), last step = birth details form. Served by the server from an allow-list of files; `/` is the site.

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
1 blessing + cover ("New Year", not Ugadi, in English) + birth profile/chart + "Lucky Indicators & Favourable Days" · 2 birth panchangam (plain-English labels in en: Vedic Year, Lunar Month, Lunar Fortnight, Lunar Day, Weekday, Birth Star, Sun-Moon Yoga, Half Lunar Day; te/hi/ta keep the Sanskrit terms), planets, Rashi Phala (no footnote) · 3 Saturn+Jupiter timeline (period, houses from Moon, combined effect), Rahu/Ketu/dasha, 12-month heat strip + how to read the scores · 4 career, finances · 5 health, relationships, love (21+ only) · 6 month-by-month notes (Saturn/Jupiter state, Sun sign change, Mars/Venus/Mercury moves, Mercury retrograde, new and full moon, festival; no scores) · 7 deep dive for the quiz's primary concern (if answered), Auspicious Dates (Muhurtham) in four purpose groups, remedies, disclaimer, and the closing line "Sarve jana Sukhino bavanthu" in the footer row (te/hi/ta show it in native script).

## Content rules
- Blessing (ॐ, गुरुभ्यो नमः, Lalitha slokam, 2 lines) is fixed Devanagari for every language, set in `i18n.ts` (`BLESSING`). Never translate or alter it.
- Love/intimacy section is shown only if the person is 21+ (`ADULT_AGE` in `astro.ts`). Under 21 it is omitted and the page count stays 7. Test with `--as-of=YYYY-MM-DD`. Keep the tone tasteful, non-explicit.
- Rashi Phala (Aadayam/Vyayam/Raja Pujyam/Avamanam) comes from `src/data/rashi-phala-2027.json` (Plavanga, one entry per Moon sign: `mesha … meena`), read by `src/engine/rashi-phala.ts` (`rashiPhalaFor`). There are NO default numbers. All 12 entries are `null` until real Ugadi Panchangam figures are pasted in; then set `verified: true` and `source`. A missing entry logs a warning and page 2 leaves the Rashi Phala block out (`YearInfo.rashiPhala` is `null`); `RASHI_PHALA_STRICT=1` makes it throw instead (use in production). Values must be integers 0-14. Test: `npx tsx src/engine/check-rashi.ts`. Do not ship to customers until the real figures are in.
- Each outlook category has `monthly` ratings (12 values, 1–5); best months = rated 4+. Ratings are internal: they drive page 3's heat strip, the "Best months" chips and "Watch out", but pages 4-6 never print `X/5` or dots.

## Using it as a module
Entry point `src/index.ts` (package `main`/`exports`). `renderPanchangamPdf(data, lang, opts)` validates, renders and returns `{ pdf, html, pages, warnings }`; `renderPanchangamPdfs(data, langs)` shares one browser; `generateReportPdf(browser, …)` for batches. Consumers import `ReportData` from the same entry. Verify with `npm run smoke`. Install elsewhere as a local dependency (`npm i ../panchangam-pdf`); the consumer needs `tsx` or a TS build step.

## Website (quiz → PDF)
- UI languages: English, Telugu, Hindi, Tamil (same as the PDF). All words live in `src/site/i18n/<lang>.json` (flat dotted keys, `{placeholder}` fills, identical key sets). `src/site/i18n.js` loads them (`t`, `tNodes` for text with links, `has`, `setLang`, `onLangChange`) and builds the header switcher `<nav id="langbar">` (English | తెలుగు | हिन्दी | தமிழ்). First visit is always English (browser language ignored); the choice is kept in `localStorage` key `tak.lang`. `questions.json` is structure only (ids, option ids, icons); its text is `area.*`, `q.<id>.title/hint/opt.<opt>/react.<opt|default>`, `load.0-4`. Add a language: dictionary file + `LANGS` in `i18n.js` and `types/report.ts` + font + `SUMMARY_WORDS`. The brand stays Latin; digits stay Latin; the blessing on the welcome screen is fixed Devanagari.
- The UI language is the report language: there is no separate "Report language" picker. `language` goes in the body of `/api/report` (summary and PDF), `create-order`, `validate-coupon`; the PDF file name carries it. The switcher is shown on the welcome screen, the questions and the details form, and hidden from the loading screen on (result, payment notices), so the language is fixed once the report is requested. Switching redraws the current screen (answers and the typed details form are kept). The legal pages keep the switcher. The legal pages translate only the footer and the switcher and show a note that their text is English.
- Fonts: Noto Sans Telugu/Devanagari/Tamil (400, 600) are `@font-face` rules with `unicode-range` in `site.css` and sit after the Latin faces in `--display`, `--caps`, `--ui`. For `:lang(te|hi|ta)` letter-spacing, uppercase and italics are off, line-heights are larger and digits use lining figures. Keep new CSS wrap-safe (`overflow-wrap: anywhere`, `min-height` not `height` on buttons).
- Translations were AI-drafted: have a native reader review te/hi/ta (website and teaser) before launch.
- The question bank is `src/site/questions.json` (structure) plus the dictionaries (text). 6 steps: 5 questions + details form. Every question has "Prefer not to say". Flow (`computeFlow` in `site.js`): focus, age, `<focus>.decision`, second, practice. Plain everyday English; keep helper text to one short line.
- Removed on purpose: month, mood ("how are you feeling"), situation, holdback, chart-style selector. They never changed the report. The API still accepts `keyMonth`/`mood` for old clients.
- Under-21 never sees love: choosing love + age under 21 switches the flow to family, with a short explanation. The teaser and deep dive also skip love under 21.
- The browser posts the details plus `answers` to `/api/report?format=summary` (the free teaser). The PDF is requested only after access is proven (free launch, coupon or paid order); it is no longer pre-built. `answers` are strictly validated (`validateAnswers` in `build-report.ts`) and only change emphasis: "For you" tag, deep dive, number of remedies. They never change the astrology.
- Teaser (`result()` in `site.js`, data from `summarize()` in `src/engine/summary.ts`): a facts row (Zodiac sign / Moon sign / Birth star) and 3 tiles shown together in one view (no carousel): (1) strongest window or life area, (2) Jupiter (else Saturn) helpful stretch tied to the Zodiac sign and Moon sign, (3) what is inside the 7-page report; the "Get my full report" and "Download PDF" buttons follow immediately. The PDF button is the checkout panel (see "Payments and access"). The teaser is worded in the visitor's language by `summarize(data, lang)` with the templates in `src/engine/content-summary.ts` (English output is unchanged; te/ta sentences avoid gluing endings to names).
- Naming: the lagna is shown as "Zodiac sign" (te/hi/ta: లగ్న రాశి / लग्न राशि / லக்ன ராசி). Never print "Rising sign". The calculation is unchanged.
- Chart style is never asked. `detectChartStyle()` in `src/engine/chart-style.ts` picks South Indian for Andhra Pradesh, Telangana, Tamil Nadu, Karnataka, Kerala (and Puducherry), North Indian for other Indian states and everywhere else. It reads the state from the last part of `placeName`; free-typed places fall back to a south-India coordinate box. An explicit `chartStyle` in the API body still wins.
- Never use `innerHTML` with user or answer text in `site.js`; text goes through `textContent`. CSP is `script-src 'self'`.
- Details form: Gender is three buttons (Male / Female / Other), none preselected, required; the hidden `gender` input carries `male|female|other`. Date of birth is typed as `DD/MM/YYYY` (input mask, `parseDob` converts to `YYYY-MM-DD` for the API; the API contract is unchanged). Toasts last 4 s (`TOAST_MS`).
- Test: `npm run check:i18n` (dictionaries and teaser, no browser) and `npm run check:i18n-ui` (all four languages at phone/tablet/desktop: no sideways scroll or clipped text, fonts loaded, switcher and saved choice, language sent with the form and PDF request, screenshots in `out/i18n-shots`). By hand: `npm run serve`, open `/`, run the whole quiz, check all 3 teaser tiles and the two buttons under them, open the PDF.

## Outer layer (person → PDF)
- `npm run serve` (PORT, HOST env; default 127.0.0.1:3000; reads `./.env` when present). `POST /api/report` takes JSON `{language, name, gender, birthDate, birthTime, placeName, latitude, longitude, timeZone, chartStyle?, contact?}` (`chartStyle` is optional and auto-detected from the place) and returns the PDF; `?format=json` returns the computed `ReportData`.
- Limits: name ≤ 40 chars, place ≤ 36 chars (longer text overflows page 1 in Tamil), body ≤ 16 KB, 10 requests/min per address, 2 PDFs rendered in parallel.
- `contact` (email/phone) is validated and dropped: never stored, logged or printed. Add delivery later in a separate module.
- Chart accuracy: Lahiri ayanamsa (linear model), mean node for Rahu, Moon/planets from astronomy-engine. Verify with `npm run check:engine` after touching `src/engine`.
- Predictions are rule-based from transits (Moon-based gochara) and dasha; text lives in `content.ts`. All te/hi/ta text is AI-drafted and needs native review.
- Festival dates use tithi at a fixed Hyderabad reference (sunrise/midday/evening/night per festival); verify against a printed Panchangam before shipping.
- Rashi Phala: see Content rules (empty lookup until real values are filled in; block omitted from page 2 meanwhile).
- Person names and places are printed as typed in every language (no transliteration yet).

## Predictions: cause, effect, timing (pages 3-7)
- Houses are counted from the Moon sign for gochara (Sun/Mars/Venus/Mercury/Moon effects, page 6 headings say so) and from the lagna for natal readings and the slow-planet transits on pages 4-5 and for Rahu/Ketu. `scoreAt()` in `predict.ts` returns the score plus language-neutral `Reason[]`; ratings are unchanged by wording.
- Pages 4-5: each outlook card prints a summary, then three blocks from `AreaInsight` (`area-insight.ts`): **What your birth chart shows** (the area's key house, its lord and dignity, occupants/aspects, the karaka), **How 2027 plays out** (Saturn/Jupiter stretches over those houses with dates, the dasha lord, Rahu/Ketu, Sun through the 10th for career), **What to do about it** (quiz decision step when the area is the focus, strong/hard-chart advice, a practical control). Key houses from the lagna: career 10 (Saturn, Sun), finances 2 and 11 (Jupiter), health 1 and 6 (Sun), relationships 7 (Venus, Jupiter), love 5 (Venus). Then "Best months", "When it eases" and "Watch out". No rating, no "Outlook X/5".
- Fit: the view model keeps a fixed number of lines per block, fewer for te/ta and for the three-card adult page 5. `generateReportPdf` retries a clipped page with `compact` level +1 (per page, up to 6) until nothing overflows; never raise page padding or shrink fonts to hide text.
- Month notes (page 6) are built from sky events (`calendar.ts`, `monthNotes` in `facts.ts`): slow-planet ingress, festival, Sun Sankranti and its house from the Moon, Mercury retrograde, antardasha start, Mars/Venus/Mercury ingress, new and full moon with the lunar month and nakshatra. A global dedupe means no sentence repeats across months, and each note is trimmed by priority to `NOTE_CAP` characters. No scores, no per-rating sentences, no rating colour on the card.
- Muhurtham (`ReportData.muhurtham`, page 7): for each purpose (new work, money and big purchases, travel, big decisions) 3 dates (2 in te/ta), computed at local sunrise at the birth place. Rules: no Tuesday/Saturday, no Ashtami or Amavasya, good tithis only, bad yogas and Vishti karana rejected, bad tara from the birth star rejected, purpose-specific nakshatras, Sarvartha Siddhi / Guru Pushya / Ravi Pushya labelled, Chandra Bala and the month's rating as score. The page tells the reader to confirm the exact muhurtham time with a priest or a printed Panchangam. Festivals now appear only inside month notes.
- Deep dive (`personal.deepDive`, page 7) is created only when the quiz answered a primary concern; the quiz decision id picks the action step. Under 21 it is never shown for love.
- A hand-written mock (`mock-chart.json`) is now generated from the engine for the sample person; regenerate it with the same call if the report shape changes.

## Compliance pages and footer (Cashfree requirement)
- Pages: `/terms`, `/privacy`, `/contact` (there is no separate refund page; refunds and cancellation are section 4 of Terms) (a trailing slash also works). Templates are `src/site/pages/*.html`; `footer.html` is the one shared footer and `index.html` carries the `<!--FOOTER-->` marker too. `src/server/pages.ts` renders them once at start-up (`loadPages`): `<!--FOOTER-->` and `{{token}}` placeholders are filled, values are HTML-escaped, an unknown token throws. Templates and `business.json` are not served as files. Styles: footer in `site.css`, page layout in `legal.css` (same black and gold; no JS, no inline script).
- Business details live in `src/server/business.json` (`legalName`, `address`, `responseTime`, `effectiveDate`, `supportEmail`). `SUPPORT_EMAIL` in the environment overrides the file. It is required when `PAYMENTS_ENABLED=true` (the server will not start without it); when payments are off a missing email only logs a warning and the pages show a visible placeholder. Update `effectiveDate` whenever wording changes.
- Footer text (exact): links "Terms & Conditions | Privacy Policy | Contact Us", the disclaimer line, "© 2026 TaraAstroKundli. All rights reserved.", and "Sarve jana Sukhino bavanthu". It is also on `/classic` (`form.html`, static copy) and the checkout panel links Terms and Privacy ("By paying you agree to...") in new tabs.
- The policy text must stay true to the app: no database, no email collected, mobile number only passed to Cashfree, birth details kept in the browser for up to 24 h while paying, refunds only for charged-but-no-PDF or duplicate charges. Change the pages whenever the behaviour changes. The wording is not legal advice: have it reviewed before relying on it.
- Test: `npm run check:pages` (no network or browser).

## City search
`GET /api/places?q=` (own limit 240/min per address) searches an offline index of ~197k places (country-state-city + all-the-cities + cities.json + `src/data/places-extra.json`), built at server start (~5 s, ~460 MB). Results carry `placeName` (<= 36 chars), latitude, longitude and IANA time zone (tz-lookup); the website fills the form from them. Villages missing from the index use the manual coordinates fields. Add missing towns to `places-extra.json`.

## Advice wording and optional LLM personalization (pages 4-6)
- Deterministic advice (`content-personal.ts`, composed in `area-insight.ts` and `build-report.ts`) varies with the running Mahadasha (`DASHA_DO`), the strength of the key house lord (`LORD_ADVICE` strong/steady/tested from dignity and house), the strongest and quietest months (`SUMMARY_WINDOW`) and the planet behind the weakest month (`CAUTION_CAUSE`). Ratings are unchanged.
- `src/engine/personalize.ts` is an optional LLM rewrite of those texts. OFF by default. Env only: `PERSONALIZE_PROVIDER=gemini|openai`, `GEMINI_API_KEY` or `OPENAI_API_KEY`, `PERSONALIZE_MODEL` (required, no default), `PERSONALIZE_TIMEOUT_MS`. Keys are never logged or put in a URL/body. Wired in `handleReport` (PDF path only, not `format=summary`) and as `--personalize` in the CLI.
- Privacy: the prompt carries computed chart facts only (signs, houses, dignities, dasha, transit dates, month strength words, the deterministic drafts, quiz concern). Never name, contact, place, birth date or time. Under 21: love is not sent and romance wording is rejected.
- Every reply is checked (JSON shape, length, target script, no markup/symbols/non-Latin digits/`X/5`, every number must appear in the facts, month notes distinct, at most 3 highlight markers). A failed check or failed call keeps the deterministic text for that block. Only the requested language is replaced. The model never changes ratings, dates, Page 3 or Rashi Phala.
- See the prompts: `npm run prompt:show -- --lang=en`. Tests with a fake model: `npm run check:personalize` (no live API call). Spot-check live output for astrology claims and have te/hi/ta reviewed by a native reader.

## Brand: Tara Astro Kundli
- The product name is `BRAND` in `i18n.ts` ("Tara Astro Kundli", Latin letters in every language). The logo exists in three copies made from the original: `src/assets/logo.png` (512 px, embedded as one base64 CSS background in the PDF by `generate-pdf.ts`, `logoUri`), `src/site/logo.png` (welcome screen and `/classic` form) and `src/site/icon.png` (header emblem, favicon, apple-touch icon). The server serves `.png` from the same allow-list as the other site files. If the logo changes, regenerate all three.
- PDF: cover (logo on the right, replaces the old sun ornament), running head on pages 2-7 (logo + name + report title), footer left cell (the brand; the sample-chart note replaces it on the mock only, so Tamil does not wrap), PDF metadata title `Tara Astro Kundli – <report title> – <name>`. Download file name: `Tara-Astro-Kundli-2027-<lang>.pdf` (server header and `site.js`).
- Website: header brand text, page title and description, footer line, welcome-screen logo, favicon. Classic form: logo and title.
- Closing line on page 7 (en): "Sarve Jana Sukhino Bavanthu" (each word capitalised). te/hi/ta stay in native script.

## Payments and access (Cashfree, web redirect, API version 2025-01-01)
- Code: `src/server/payments.ts` (config, tokens, coupon check, Cashfree calls, webhook signature) and the routes in `src/server/index.ts`. Env names and meaning are in `.env.example`; all are server-side only (`PAYMENTS_ENABLED`, `FREE_COUPON_CODES`, `CASHFREE_APP_ID`, `CASHFREE_SECRET_KEY`, `CASHFREE_ENV`, `REPORT_PRICE_INR`, `REPORT_LIST_PRICE_INR`, `PUBLIC_BASE_URL`, optional `ACCESS_TOKEN_SECRET`, `TRUST_PROXY`). A bad or incomplete config throws at start-up.
- `PAYMENTS_ENABLED=false` (default) = free launch: `/api/report` needs no proof, the button reads "Download Full Report (Free Launch Access)", `create-order` answers `{ bypassed: true, token }` and Cashfree is never called. `true` = the PDF and `?format=json` need proof; `?format=summary` (teaser) stays free; `/classic` redirects to `/`.
- Proof is sent to `/api/report` as `accessToken` (free token from `create-order` or `validate-coupon`: HMAC-signed, 6 h, tied to the chart) or `orderId` (server calls `GET /pg/orders/{id}`; must be `order_status === "PAID"` and carry the same chart hash in order tag `rk`). The hash covers birth date, time, lat/lon and time zone only (not the name or language). No database: a paid order can be re-downloaded any time with the same birth details.
- Price: the customer is charged `REPORT_PRICE_INR` (default 99, the launch price). `REPORT_LIST_PRICE_INR` (default 199, shown only when higher than the price; `0` hides it) is display only: the checkout panel shows it struck through with a "Launch price" tag. The amount sent to Cashfree always comes from the server config, never from the browser.
- Endpoints: `GET /api/checkout-config` (paymentsEnabled, priceInr, listPriceInr, mode only), `POST /api/validate-coupon`, `POST /api/create-order` (launch switch, then coupon, then Cashfree; a wrong coupon is a 400, never a charge), `GET /api/verify-order?order_id=` or `?token=`, `POST /api/cashfree-webhook` (HMAC of timestamp + raw body; logs `payment: ... order=... amount=...` only).
- Coupons: compared case-insensitively and trimmed, 8 attempts per minute per address; the list never leaves the server. Cashfree gets only a random customer id, the mobile number the buyer typed (required by Cashfree; not stored or logged by us), the amount and the chart hash. No name, birth data or place is sent.
- Browser: `checkoutPanel()` in `site.js`. Cashfree's script (`https://sdk.cashfree.com/js/v3/cashfree.js`, same file the npm package loads) is added only when payments are on, with `mode` from the server. The CSP allows Cashfree only when payments are on. Before leaving for payment the birth details (no contact) are kept in `localStorage` key `tak.pending` for up to 24 h and removed after the download; the return URL is `/?order_id=...`.
- Tests (no real keys or network): `npm run check:payments` (server, fake Cashfree) and `npm run check:checkout` (browser, stubbed Cashfree script). A live sandbox payment has not been run from here.
