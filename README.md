# ফ্যামিলি কার্ড — উপকারভোগী তথ্য অনুসন্ধান

A frontend-only React app (Vite + Tailwind CSS) for searching the beneficiaries of a scanned "ফ্যামিলি কার্ড" list, viewing each person as a card,
and downloading it as a PNG/JPG image or printing it. All data lives in a local JSON file — **no database, no backend, no API calls.**

> **Status of the data:** the supplied PDF contains **89 of the 198** beneficiaries declared in its title (ক্রমিক ১–৮৯). 80 records are `verified`, 9 are `needs_review`.
> The app shows this openly. See [docs/DATA_EXTRACTION_REPORT.md](docs/DATA_EXTRACTION_REPORT.md) and [docs/DATA_VERIFICATION_REPORT.md](docs/DATA_VERIFICATION_REPORT.md).

## ⚠ Privacy — read before deploying

The data set contains personal information about real people (names, parents' names, ward, application IDs).

* **Bundling the JSON into a frontend means every record is downloadable by anyone who can open the website.** Search is only a convenience, not access control.
* The default setup is **local-only** (`npm run dev` binds to `127.0.0.1`). Nothing is sent anywhere; fonts are bundled (no Google Fonts request); there is no analytics.
* The page carries `noindex` meta tags and `public/robots.txt` disallows crawling, but these only ask well-behaved crawlers to stay away — they do **not** protect the data.
* **Do not** publish `CamScanner….pdf`, `src/data/familyCards.json`, or `scripts/transcription.tsv` to a public Git repository or public web host.
  `.gitignore` excludes them, but check before every push.
* If public/organisation-wide deployment is planned, the records need real **authorisation, access control and a backend** (authenticated API, server-side search, audit log) —
  and the legal basis for sharing the data must be confirmed. This project deliberately has no fake login or "secure" claims.

The card is labelled as a **informational record, not a government-issued ID or authorisation**. It contains no logos, seals, signatures or QR/verification claims.

## Data file is not in this repository

`src/data/familyCards.json`, the source PDF, `scripts/transcription.tsv`, and the tests that use real names (`tests/search.test.mjs`, `tests/e2e/browser.e2e.mjs`)
are deliberately **not committed** (personal data of real people; this repository is public). After cloning, place `src/data/familyCards.json`
(schema: see the extraction report) on your machine before running `npm run dev` / `npm run build`, otherwise the build cannot find the data.

## Quick start

Requires Node.js 18+ (developed on Node 26).

```bash
npm install
npm run dev        # http://127.0.0.1:5173
```

```bash
npm run build      # production build in dist/
npm run preview    # serve the build locally
npm test           # unit tests (search, normalisation, dataset shape)
npm run test:e2e   # browser test (needs Google Chrome; set CHROME_PATH if not at the default Windows path; start `npm run dev` first)
```

## Features

* Live Bengali search over **নারী প্রধানের নাম, পিতার নাম, মাতার নাম, আবেদন আইডি, ক্রমিক নং**
  * Unicode NFC, zero-width character, nukta (ড়/ঢ়/য়) normalisation; repeated spaces and surrounding spaces ignored
  * Bengali **and** English digits (`৭৩` = `73`; `1234567890` = `১২৩৪৫৬৭৮৯০`); honorific prefixes (মোঃ / মোসাঃ / আঃ …) are ignored when matching
  * Ranking: exact → starts-with → contains → **similar-spelling suggestions** (ী/ি, শ/ষ/স, ণ/ন, য/জ, one-letter typos). Suggestions are labelled "সম্ভাব্য মিল — নিশ্চিত পরিচয় নয়" and never merged with real matches
  * Same-name people are always shown as separate cards
  * Optional ইউনিয়ন / ওয়ার্ড filters, clear buttons, result count, empty / no-result / loading / error states
* Records with `needs_review` are marked only in the data (`verificationStatus`, `verificationNote`) and in the reports; the UI shows no warning banner
* Family Card view with **Download PNG**, **Download JPG** (3× pixel ratio ≈ 2580 px wide, fonts awaited before export, fixed-size export node so mobile exports are identical), **Print Card** (card only, A4) and **copy details**
* Dashboard counts (মোট উপকারভোগী / ইউনিয়ন / ওয়ার্ড / যাচাইকৃত) are computed from the JSON
* Responsive, keyboard accessible, `prefers-reduced-motion` respected. (Dark mode was intentionally left out to keep the interface simple.)

## Project structure

```
src/
  components/  Header, SearchBar, SearchFilters, StatsCards, BeneficiaryCard, FamilyCard, DownloadButtons, Footer
  pages/Home.jsx
  utils/       normalizeBengali.js · search.js · exportCard.js
  data/        familyCards.json (records)  ·  meta.json (document title, declared total 198)
scripts/       transcription.tsv (hand transcription of the PDF)  ·  build-data.mjs (TSV → JSON + stats)
tests/         search.test.mjs (unit)  ·  e2e/browser.e2e.mjs (Chrome, via playwright-core)
docs/          DATA_EXTRACTION_REPORT.md · DATA_VERIFICATION_REPORT.md · verification-stats.json
```

## Updating the data

1. Append rows to `scripts/transcription.tsv`
   (`serial|sourcePage|ward|applicationId|name|father|mother|religion|status|note`; leave a cell empty for `null`; use `needs_review` + a note for anything uncertain).
2. For a new PDF page, add its first serial number to `firstSerialOnPage` in `scripts/build-data.mjs`.
3. `npm run data:build` regenerates `src/data/familyCards.json` and `docs/verification-stats.json`; update `declaredTotal` in `src/data/meta.json` if the source changes.

## Testing performed

See the final summary in the conversation / `npm test` and `npm run test:e2e` output. The e2e run uses desktop Chrome (headless) and an emulated 390 px phone; it **has not been run on real iOS/Safari or Android devices.**
Real-device download behaviour (especially iOS Safari, which may open the image instead of saving it) should be checked manually.
