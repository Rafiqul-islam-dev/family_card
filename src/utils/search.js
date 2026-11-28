import { normalizeText, stripHonorifics, skeleton, editDistance, toEnglishDigits } from "./normalizeBengali.js";

/**
 * Match types, strongest first. Only "exact" means the typed text equals the field.
 * "similar" results are suggestions - they are never confirmed identities.
 */
export const MATCH = { EXACT: "exact", PREFIX: "prefix", PARTIAL: "partial", SIMILAR: "similar", NUMBER: "number" };

const FIELDS = [
  { key: "beneficiaryName", label: "নারী প্রধানের নাম", weight: 0 },
  { key: "fatherName", label: "পিতার নাম", weight: -12 },
  { key: "motherName", label: "মাতার নাম", weight: -12 },
];

const cache = new WeakMap();

function prepare(record) {
  // Normalisation is cached per record object so it runs only once.
  let p = cache.get(record);
  if (!p) {
    p = {
      serialEn: toEnglishDigits(record.serialNumber),
      appId: toEnglishDigits(record.applicationId ?? ""),
      fields: FIELDS.map((f) => {
        const raw = record[f.key] ?? "";
        return { ...f, norm: normalizeText(raw), loose: stripHonorifics(raw), skel: skeleton(raw) };
      }),
    };
    cache.set(record, p);
  }
  return p;
}

function closeWord(word, token) {
  if (token.length >= 3 && word.includes(token)) return true;
  if (token.length < 4) return false; // too short to fuzzy-match safely
  const max = token.length >= 8 ? 2 : 1;
  return editDistance(word, token, max) <= max;
}

function scoreText(field, q, qLoose, qSkel, qTokens) {
  const { norm, loose, skel } = field;
  if (!norm) return null;
  if (norm === q || (qLoose && loose === qLoose)) return { score: 100, type: MATCH.EXACT };
  const needle = qLoose || q;
  if (norm.startsWith(q) || loose.startsWith(needle)) return { score: 85, type: MATCH.PREFIX };
  if (loose.split(" ").some((w) => w.startsWith(needle))) return { score: 75, type: MATCH.PREFIX };
  if (norm.includes(q) || loose.includes(needle)) return { score: 62, type: MATCH.PARTIAL };
  if (qTokens.length > 1 && qTokens.every((t) => loose.includes(t) || norm.includes(t))) return { score: 55, type: MATCH.PARTIAL };
  // --- suggestions only below this line ---
  if (qSkel && skel.includes(qSkel)) return { score: 38, type: MATCH.SIMILAR };
  const sWords = skel.split(" ");
  const sTokens = qSkel.split(" ").filter(Boolean);
  if (sTokens.length && sTokens.every((t) => sWords.some((w) => closeWord(w, t)))) return { score: 25, type: MATCH.SIMILAR };
  return null;
}

/**
 * Search records. Returns [{ record, score, type, field }] sorted best-first.
 * Filters (union / ward) are applied before matching. An empty query returns
 * every record that passes the filters.
 */
export function searchRecords(records, query, { union = "", ward = "" } = {}) {
  const pool = records.filter((r) => (!union || r.union === union) && (!ward || r.ward === ward));
  const q = normalizeText(query);
  const serialOf = (r) => Number(r.id.slice(3));

  if (!q) return pool.map((record) => ({ record, score: 0, type: null, field: null }));

  const out = [];

  if (/^[০-৯]+$/.test(q)) {
    // Numeric query: serial number (exact) or application ID (contains, 3+ digits)
    const qEn = toEnglishDigits(q);
    for (const record of pool) {
      const p = prepare(record);
      if (p.serialEn !== "" && Number(p.serialEn) === Number(qEn)) {
        out.push({ record, score: 100, type: MATCH.NUMBER, field: "ক্রমিক নং" });
      } else if (p.appId && qEn.length >= 3 && p.appId.includes(qEn)) {
        const score = p.appId === qEn ? 99 : p.appId.startsWith(qEn) ? 80 : 60;
        out.push({ record, score, type: MATCH.NUMBER, field: "আবেদন আইডি" });
      }
    }
  } else {
    const qLoose = stripHonorifics(q);
    const qSkel = skeleton(q);
    const qTokens = qLoose.split(" ").filter(Boolean);
    for (const record of pool) {
      let best = null;
      for (const f of prepare(record).fields) {
        const s = scoreText(f, q, qLoose, qSkel, qTokens);
        if (!s) continue;
        const score = s.score + f.weight;
        if (!best || score > best.score) best = { score, type: s.type, field: f.label };
      }
      if (best) out.push({ record, ...best });
    }
  }

  return out.sort((a, b) => b.score - a.score || serialOf(a.record) - serialOf(b.record));
}

/** Dashboard numbers, computed from the data - nothing is hard-coded. */
export function computeStats(records) {
  const unions = new Set(records.map((r) => r.union).filter(Boolean));
  const wards = new Set(records.filter((r) => r.ward).map((r) => `${r.union}|${r.ward}`));
  return {
    total: records.length,
    unions: unions.size,
    wards: wards.size,
    verified: records.filter((r) => r.verificationStatus === "verified").length,
    needsReview: records.filter((r) => r.verificationStatus !== "verified").length,
  };
}

export function uniqueSorted(records, key) {
  return [...new Set(records.map((r) => r[key]).filter(Boolean))].sort((a, b) => a.localeCompare(b, "bn"));
}
