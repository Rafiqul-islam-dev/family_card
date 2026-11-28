// Builds src/data/familyCards.json and docs/verification-stats.json from scripts/transcription.tsv.
// The TSV is the hand-transcribed (visually read) content of the scanned PDF.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const lines = fs.readFileSync(path.join(root, "scripts/transcription.tsv"), "utf8")
  .split(/\r?\n/).filter((l) => l.trim() && !l.startsWith("#"));

const BN = "০১২৩৪৫৬৭৮৯";
const toBn = (n) => String(n).replace(/\d/g, (d) => BN[d]);
const nul = (v) => (v === undefined || v.trim() === "" ? null : v.trim());
// First serial number printed on each PDF page (for source-row mapping).
const firstSerialOnPage = { 1: 1, 4: 19, 5: 43, 6: 67 };

const records = lines.map((line) => {
  const [serial, page, ward, appId, name, father, mother, religion, status, note] = line.split("|");
  const n = Number(serial);
  const p = Number(page);
  return {
    id: `FC-${String(n).padStart(4, "0")}`,
    serialNumber: toBn(n),
    district: "ঝালকাঠি",
    upazila: "ঝালকাঠি সদর",
    union: "গভা রামচন্দ্রপুর",
    ward: nul(ward),
    applicationId: nul(appId),
    beneficiaryName: nul(name),
    fatherName: nul(father),
    motherName: nul(mother),
    religion: nul(religion),
    sourcePage: p,
    sourceRow: n - firstSerialOnPage[p] + 1,
    ...(n >= 19 && n <= 42 ? { alsoOnPages: [2, 3] } : {}),
    verificationStatus: status.trim(),
    verificationNote: nul(note),
  };
});

fs.writeFileSync(path.join(root, "src/data/familyCards.json"), JSON.stringify(records, null, 2) + "\n");

// ---- stats for the verification report ----
const serials = records.map((r) => Number(r.id.slice(3)));
const gaps = [];
for (let i = 1; i <= Math.max(...serials); i++) if (!serials.includes(i)) gaps.push(i);
const dupSerial = serials.filter((s, i) => serials.indexOf(s) !== i);
const byName = {};
records.forEach((r) => (byName[r.beneficiaryName] ||= []).push(r.id));
const sameName = Object.entries(byName).filter(([, ids]) => ids.length > 1);
const tuple = (r) => [r.beneficiaryName, r.fatherName, r.motherName].join("¦");
const seen = {};
const exactDup = [];
records.forEach((r) => { if (seen[tuple(r)]) exactDup.push([seen[tuple(r)], r.id]); else seen[tuple(r)] = r.id; });
const appIds = records.map((r) => r.applicationId).filter(Boolean);
const dupApp = appIds.filter((a, i) => appIds.indexOf(a) !== i);
const missing = {};
["ward", "applicationId", "beneficiaryName", "fatherName", "motherName", "religion"].forEach((k) => {
  missing[k] = records.filter((r) => r[k] === null).map((r) => r.id);
});
const stats = {
  total: records.length,
  verified: records.filter((r) => r.verificationStatus === "verified").length,
  needsReview: records.filter((r) => r.verificationStatus !== "verified").map((r) => ({ id: r.id, note: r.verificationNote })),
  byPage: records.reduce((a, r) => ((a[r.sourcePage] = (a[r.sourcePage] || 0) + 1), a), {}),
  byWard: records.reduce((a, r) => ((a[r.ward] = (a[r.ward] || 0) + 1), a), {}),
  byReligion: records.reduce((a, r) => ((a[r.religion] = (a[r.religion] || 0) + 1), a), {}),
  serialGaps: gaps, dupSerial, sameName, exactDup, dupApp, missing,
  appIdCount: appIds.length,
};
fs.writeFileSync(path.join(root, "docs/verification-stats.json"), JSON.stringify(stats, null, 2) + "\n");
console.log(JSON.stringify({ total: stats.total, verified: stats.verified, review: stats.needsReview.length, gaps, dupSerial, exactDup, dupApp, sameNameGroups: sameName.length, byWard: stats.byWard, byReligion: stats.byReligion }, null, 1));
