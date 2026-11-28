// Helpers for matching Bengali text reliably.

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩"; // Arabic-Indic digits, in case of copy/paste

/** English / Arabic-Indic digits -> Bengali digits. */
export function toBengaliDigits(input) {
  return String(input ?? "")
    .replace(/[0-9]/g, (d) => BN_DIGITS[d])
    .replace(/[٠-٩]/g, (d) => BN_DIGITS[AR_DIGITS.indexOf(d)]);
}

/** Bengali / Arabic-Indic digits -> English digits (for numeric comparison). */
export function toEnglishDigits(input) {
  return String(input ?? "")
    .replace(/[০-৯]/g, (d) => String(BN_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
}

/**
 * Canonical form used for comparing text:
 * NFC, no zero-width characters, precomposed nukta letters decomposed
 * consistently, Bengali digits, lower-case Latin, single spaces, trimmed.
 */
export function normalizeText(input) {
  return toBengaliDigits(
    String(input ?? "")
      .normalize("NFC")
      .replace(/[​-‍⁠﻿]/g, "") // zero-width characters
      .replace(/ড়/g, "ড়") // ড়
      .replace(/ঢ়/g, "ঢ়") // ঢ়
      .replace(/য়/g, "য়") // য়
      .toLowerCase()
  )
    .replace(/\s+/g, " ")
    .trim();
}

// Prefix words whose spelling varies between records (মোঃ, মো, মোসাঃ ...)
const HONORIFICS = new Set(["মোঃ", "মো:", "মো", "মোছাঃ", "মোছা:", "মোসাঃ", "মোসা:", "মোসা", "মোসাম্মৎ", "মৃত", "আঃ", "আ:"]);

export function stripHonorifics(text) {
  return normalizeText(text)
    .split(" ")
    .filter((t) => t && !HONORIFICS.has(t))
    .join(" ");
}

/**
 * "Skeleton" form: folds letters that are commonly confused in Bengali spelling
 * (short/long vowels, শ/ষ/স, ণ/ন, য/জ, visarga). Used ONLY to suggest possible
 * matches - never as proof of identity.
 */
export function skeleton(text) {
  return stripHonorifics(text)
    .replace(/ী/g, "ি") // ী -> ি
    .replace(/ূ/g, "ু") // ূ -> ু
    .replace(/ঈ/g, "ই") // ঈ -> ই
    .replace(/ঊ/g, "উ") // ঊ -> উ
    .replace(/[ষশ]/g, "স") // ষ শ -> স
    .replace(/ণ/g, "ন") // ণ -> ন
    .replace(/য(?!়)/g, "জ") // য -> জ (য় is left alone)
    .replace(/[ঃ.,;:()\-্]/g, "") // visarga, punctuation, hasanta
    .replace(/\s+/g, " ")
    .trim();
}

/** Levenshtein distance with an early exit once it exceeds `max`. */
export function editDistance(a, b, max = 3) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const A = Array.from(a);
  const B = Array.from(b);
  let prev = Array.from({ length: B.length + 1 }, (_, i) => i);
  for (let i = 1; i <= A.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= B.length; j++) {
      const cost = A[i - 1] === B[j - 1] ? 0 : 1;
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[B.length];
}
