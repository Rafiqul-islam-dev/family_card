# Data Extraction Report

Source: `CamScanner 28-11-2026 14.47.pdf` (6 pages, phone-camera scan of a printed table).
Document title (as printed): *১ম পর্যায়ে ফ্যামিলি কার্ডের জন্য উপযুক্ত ব্যক্তিদের তালিকা (খসড়া তালিকা - ১ম পর্যায়)*
Area: ঝালকাঠি জেলা, ঝালকাঠি সদর, গভা রামচন্দ্রপুর ইউনিয়ন · Prepared: ২৬ নভেম্বর, ২০২৬ · **Declared total: ১৯৮ জন**

## Method

| Step | What was done |
|------|---------------|
| 1 | Rendered every PDF page to a bitmap at native resolution (mupdf, Node.js). |
| 2 | Detected orientation: page 1 is landscape-upright; pages 2–6 are rotated 90° and were rotated back (270°) before reading. |
| 3 | Cut each page into overlapping horizontal bands and re-rendered the table columns at ~1800 px wide (and at native resolution for blurry areas) so every cell was legible. |
| 4 | Read every row visually and transcribed it into `scripts/transcription.tsv` (one line per row, with page, ward, application ID, names, religion, status and note). |
| 5 | `scripts/build-data.mjs` turns the transcription into `src/data/familyCards.json` and into the statistics used in the verification report. |

**No OCR engine was used.** No Bengali OCR (Tesseract etc.) is installed in this environment and the scan is a curved, perspective-skewed photo,
so automatic OCR would have been less reliable than reading the bands directly. The consequence is that all values are a **single human-style reading** by one
reader (the AI assistant), not an independent double-keyed transcription. See the verification report for what that does and does not guarantee.

## What the PDF actually contains

| PDF page | Content | Rows |
|---------:|---------|------|
| 1 | Title block + table | ক্রমিক ১–১৮ |
| 2 | Table continuation | ক্রমিক ১৯–৪২ |
| 3 | **Re-scan of page 2** | ক্রমিক ১৯–৪২ (duplicate) |
| 4 | **Re-scan of page 2** (clearest of the three) | ক্রমিক ১৯–৪২ (duplicate) |
| 5 | Table continuation | ক্রমিক ৪৩–৬৬ |
| 6 | Table continuation, photographed cut off at the bottom | ক্রমিক ৬৭–৮৯ (row ৮৯ partial; row ৯০ only its serial/district visible) |

* Pages 2, 3 and 4 are the **same 24 rows scanned three times**. They were imported **once** (from page 4, the cleanest) and the other two scans were used as independent
  cross-checks (page 2 read in full, row by row, and found identical; page 3 compared at overview level only). Records 19–42 therefore carry `"alsoOnPages": [2, 3]`.
* The *আবেদন আইডি* (application ID) column is **empty for rows 1–72 and 86–89**; IDs are printed only for rows 73–85 (13 IDs). They are stored as 10-digit strings.
* *ওয়ার্ড*: rows 1–72 are ওয়ার্ড নং ০১; rows 73–89 are ওয়ার্ড নং ০৩. Stored as `"০১"` / `"০৩"` (the number only; the UI prints "ওয়ার্ড নং ").
* District, upazila and union are the same on every row (ঝালকাঠি / ঝালকাঠি সদর / গভা রামচন্দ্রপুর).

## ⚠ Blocker: the PDF is incomplete

The header declares **১৯৮** beneficiaries, but the scan contains only **৮৯ distinct rows (ক্রমিক ১–৮৯)**.
**Rows ৯০–১৯৮ (up to ১০৯ people) are not in the file.** Nothing was invented to fill the gap.
The app shows a visible notice about this, computed from `src/data/meta.json` (declared total) versus the number of records.

To complete the dataset: obtain the remaining pages (and a re-scan of the bottom of page 6), append the rows to `scripts/transcription.tsv`, add the new page
numbers to `firstSerialOnPage` in `scripts/build-data.mjs`, and run `npm run data:build`.

## Output

* `src/data/familyCards.json` — 89 records, fields as in the requested schema plus `alsoOnPages` (rows 19–42) and `verificationNote`.
* Missing values are `null` (e.g. application ID, or the cut-off cells of record FC-0089).
* `verificationStatus` is `verified` (80) or `needs_review` (9). See `DATA_VERIFICATION_REPORT.md`.
