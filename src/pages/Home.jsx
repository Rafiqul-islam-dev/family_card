import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, ArrowLeft, FileWarning, Loader2, SearchX, Sparkles, X } from "lucide-react";
import SearchBar from "../components/SearchBar.jsx";
import SearchFilters from "../components/SearchFilters.jsx";
import StatsCards from "../components/StatsCards.jsx";
import BeneficiaryCard from "../components/BeneficiaryCard.jsx";
import { FamilyCardPreview } from "../components/FamilyCard.jsx";
import DownloadButtons from "../components/DownloadButtons.jsx";
import { computeStats, searchRecords, uniqueSorted, MATCH } from "../utils/search.js";
import { toBengaliDigits } from "../utils/normalizeBengali.js";

const dataFiles = import.meta.glob("../data/familyCards.json");

export default function Home() {
  const [records, setRecords] = useState(null);
  const [meta, setMeta] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [query, setQuery] = useState("");
  const [union, setUnion] = useState("");
  const [ward, setWard] = useState("");
  const [selected, setSelected] = useState(null);
  const deferredQuery = useDeferredValue(query);
  const resultsRef = useRef(null);
  const inputRef = useRef(null);
  const cardRef = useRef(null);
  const lastScroll = useRef(0);

  // Data is loaded lazily from the local JSON file (no network request to any API).
  useEffect(() => {
    let alive = true;
    // import.meta.glob keeps the build working even when the (git-ignored) data file is absent.
    const loadData = dataFiles["../data/familyCards.json"];
    Promise.all([loadData ? loadData() : Promise.reject(new Error("familyCards.json missing")), import("../data/meta.json")])
      .then(([d, m]) => {
        if (!Array.isArray(d.default)) throw new Error("invalid data");
        if (alive) {
          setRecords(d.default);
          setMeta(m.default);
        }
      })
      .catch((e) => {
        console.error(e);
        if (alive) setLoadError("ডেটা ফাইল লোড করা যায়নি। দয়া করে প্রকল্পের README অনুযায়ী src/data/familyCards.json ফাইলটি আছে কিনা দেখুন।");
      });
    return () => {
      alive = false;
    };
  }, []);

  const stats = useMemo(() => (records ? computeStats(records) : null), [records]);
  const unions = useMemo(() => (records ? uniqueSorted(records, "union") : []), [records]);
  const wards = useMemo(() => (records ? uniqueSorted(records.filter((r) => !union || r.union === union), "ward") : []), [records, union]);

  const filtersActive = Boolean(union || ward);
  const hasInput = Boolean(deferredQuery.trim() || filtersActive);
  const results = useMemo(
    () => (records && hasInput ? searchRecords(records, deferredQuery, { union, ward }) : []),
    [records, deferredQuery, union, ward, hasInput]
  );
  const similarOnly = results.length > 0 && results.every((r) => r.type === MATCH.SIMILAR);
  const exactCount = results.filter((r) => r.type === MATCH.EXACT || r.type === MATCH.NUMBER).length;

  const coverage = useMemo(() => {
    if (!records || !meta?.declaredTotal) return null;
    const maxSerial = Math.max(...records.map((r) => Number(r.id.slice(3))));
    return records.length < meta.declaredTotal ? { count: records.length, maxSerial, declared: meta.declaredTotal } : null;
  }, [records, meta]);

  const clearAll = useCallback(() => {
    setQuery("");
    setUnion("");
    setWard("");
    inputRef.current?.focus();
  }, []);

  const open = (record) => {
    lastScroll.current = window.scrollY;
    setSelected(record);
    window.scrollTo({ top: 0, behavior: "auto" });
  };
  const back = () => {
    setSelected(null);
    requestAnimationFrame(() => window.scrollTo({ top: lastScroll.current, behavior: "auto" }));
  };

  // ------------------------------------------------------------------ detail view
  if (selected) {
    return (
      <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6" aria-label="উপকারভোগীর বিস্তারিত">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
          <button
            type="button"
            onClick={back}
            className="inline-flex items-center gap-2 rounded-xl border border-brand-300 bg-white px-4 py-2.5 font-semibold text-brand-800 transition hover:bg-brand-50"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            ফলাফলে ফিরে যান
          </button>
        </div>
        <FamilyCardPreview record={selected} cardRef={cardRef} />
        <div className="mt-6">
          <DownloadButtons cardRef={cardRef} record={selected} />
        </div>
      </section>
    );
  }

  // ------------------------------------------------------------------ home / search view
  return (
    <>
      <section className="hero-bg relative overflow-hidden text-white print:hidden">
        <div className="hero-pattern absolute inset-0" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-12 sm:px-6 sm:pb-16 sm:pt-16">
          <h1 className="text-center text-4xl font-bold tracking-wide sm:text-5xl">ফ্যামিলি কার্ড</h1>
          <p className="mt-3 text-center text-lg text-brand-100 sm:text-xl">ফ্যামিলি কার্ড উপকারভোগী তথ্য অনুসন্ধান</p>
          <div className="mt-8">
            <SearchBar
              value={query}
              onChange={setQuery}
              onClear={() => {
                setQuery("");
                inputRef.current?.focus();
              }}
              onSubmit={() => resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })}
              inputRef={inputRef}
            />
            <p className="mt-3 flex items-start justify-center gap-2 text-center text-sm text-brand-100">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                নারী প্রধানের নাম, পিতা/মাতার নাম, আবেদন আইডি বা ক্রমিক নং লিখুন। নামের অংশ লিখলেও চলবে; বাংলা বা ইংরেজি সংখ্যা ব্যবহার করা যাবে।
              </span>
            </p>
            {records && (
              <SearchFilters
                unions={unions}
                wards={wards}
                union={union}
                ward={ward}
                onUnion={(v) => {
                  setUnion(v);
                  setWard("");
                }}
                onWard={setWard}
                onReset={clearAll}
                active={filtersActive || Boolean(query)}
              />
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="-mt-8 relative z-10 print:hidden">
          {stats ? (
            <StatsCards stats={stats} />
          ) : (
            !loadError && <div className="h-24 animate-pulse rounded-2xl bg-white/70 shadow-soft" aria-hidden="true" />
          )}
        </div>

        {coverage && (
          <div role="note" className="mt-5 flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 print:hidden">
            <FileWarning className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              <strong>অসম্পূর্ণ তালিকা:</strong> মূল নথির শিরোনামে মোট {toBengaliDigits(coverage.declared)} জন উল্লেখ আছে, কিন্তু প্রাপ্ত স্ক্যান
              কপিতে ক্রমিক ১ থেকে {toBengaliDigits(coverage.maxSerial)} পর্যন্ত মোট {toBengaliDigits(coverage.count)}টি এন্ট্রি আছে। বাকি এন্ট্রি
              এখানে নেই — তাই “কোনো তথ্য পাওয়া যায়নি” মানে এই নয় যে ব্যক্তিটি মূল তালিকায় নেই।
            </p>
          </div>
        )}

        <section ref={resultsRef} aria-live="polite" className="scroll-mt-24 py-10">
          {loadError && (
            <div role="alert" className="flex items-start gap-3 rounded-2xl bg-accent-50 p-5 text-accent-700 ring-1 ring-accent-100">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              <p>{loadError}</p>
            </div>
          )}

          {!records && !loadError && (
            <div className="flex flex-col items-center gap-3 py-16 text-brand-700" role="status">
              <Loader2 className="h-9 w-9 animate-spin" aria-hidden="true" />
              <p>তথ্য লোড হচ্ছে…</p>
            </div>
          )}

          {records && !hasInput && (
            <div className="rounded-3xl border border-dashed border-brand-300 bg-white/70 px-6 py-14 text-center">
              <p className="text-xl font-semibold text-brand-800">অনুসন্ধান শুরু করুন</p>
              <p className="mx-auto mt-2 max-w-xl text-slate-600">
                উপরের বাক্সে উপকারভোগীর নাম লিখুন। টাইপ করার সাথে সাথেই ফলাফল দেখা যাবে। একই নামের একাধিক ব্যক্তি থাকলে সবাইকে আলাদা করে দেখানো হবে।
              </p>
            </div>
          )}

          {records && hasInput && results.length === 0 && (
            <div className="rounded-3xl bg-white px-6 py-14 text-center shadow-soft ring-1 ring-brand-100" data-testid="no-results">
              <SearchX className="mx-auto h-12 w-12 text-slate-400" aria-hidden="true" />
              <p className="mt-3 text-xl font-semibold text-slate-800">কোনো তথ্য পাওয়া যায়নি</p>
              <p className="mx-auto mt-2 max-w-lg text-slate-600">
                বানান পরিবর্তন করে বা নামের অংশ লিখে আবার চেষ্টা করুন। ফিল্টার ব্যবহার করলে তা মুছে দেখুন।
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white transition hover:bg-brand-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
                অনুসন্ধান মুছুন
              </button>
            </div>
          )}

          {records && results.length > 0 && (
            <>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-lg font-semibold text-brand-900" data-testid="result-count">
                  {toBengaliDigits(results.length)}টি ফলাফল পাওয়া গেছে
                  {exactCount > 0 && exactCount < results.length && (
                    <span className="ml-2 text-sm font-normal text-slate-500">(সরাসরি মিল {toBengaliDigits(exactCount)}টি)</span>
                  )}
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 ring-1 ring-slate-200 transition hover:bg-white hover:text-slate-900"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  অনুসন্ধান মুছুন
                </button>
              </div>
              {similarOnly && (
                <p role="note" className="mb-5 rounded-xl bg-sky-50 p-3 text-sm text-sky-900 ring-1 ring-sky-200">
                  সরাসরি কোনো মিল নেই। নিচে বানান কাছাকাছি কয়েকটি <strong>সম্ভাব্য</strong> ফলাফল দেওয়া হলো — এগুলো নিশ্চিত পরিচয় নয়; দয়া করে বাকি তথ্য মিলিয়ে নিন।
                </p>
              )}
              <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3" data-testid="results">
                {results.map((r) => (
                  <li key={r.record.id} className="min-w-0">
                    <BeneficiaryCard record={r.record} match={r} onOpen={open} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </div>
    </>
  );
}
