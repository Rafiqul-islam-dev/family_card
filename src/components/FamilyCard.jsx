import { forwardRef } from "react";
import {
  BadgeInfo,
  CreditCard,
  Fingerprint,
  Flower2,
  Hash,
  Home,
  Landmark,
  MapPin,
  MapPinned,
  User,
  UserRound,
} from "lucide-react";
import { stripHonorifics } from "../utils/normalizeBengali.js";

const EXPORT_WIDTH = 860;
const MISSING = "উল্লেখ নেই";

/** First letter (grapheme) of the name, skipping honorifics such as মোসাঃ — used only as a decorative monogram. */
function monogram(name) {
  const base = stripHonorifics(name || "") || name || "";
  if (!base) return "ফ";
  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const first = new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(base)[Symbol.iterator]().next().value;
    if (first) return first.segment;
  }
  return Array.from(base)[0];
}

function Item({ icon: Icon, label, value, mono }) {
  return (
    <div className="flex items-start gap-3 border-b border-brand-100/80 py-3 last:border-b-0 @xl:gap-3.5 @xl:py-3.5">
      <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-brand-200 @xl:h-10 @xl:w-10">
        <Icon className="h-[18px] w-[18px] @xl:h-5 @xl:w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <p className="text-[13px] font-medium leading-snug text-brand-700 @xl:text-[15px]">{label}</p>
        <p className={`mt-0.5 break-words text-[17px] font-semibold leading-snug @xl:text-[21px] ${value ? "text-slate-900" : "text-slate-400"} ${mono ? "tracking-wide" : ""}`}>
          {value || MISSING}
        </p>
      </div>
    </div>
  );
}

function Panel({ title, children, className = "" }) {
  return (
    <section className={`rounded-2xl border border-brand-100 bg-white/90 px-4 pb-1 pt-3 shadow-[0_1px_0_rgb(8_68_47/0.04)] @xl:px-6 @xl:pt-4 ${className}`}>
      <h3 className="flex items-center gap-2 text-[13px] font-bold uppercase tracking-wider text-accent-600 @xl:text-[15px]">
        <span className="h-2 w-2 rounded-full bg-accent-600" aria-hidden="true" />
        {title}
      </h3>
      {children}
    </section>
  );
}

function Chip({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-[13px] font-medium text-white ring-1 ring-white/30 @xl:text-[15px]">
      {children}
    </span>
  );
}

/**
 * The card. It sizes itself with container queries, so the same component renders
 * a comfortable single-column layout on phones and the full layout at 860px (export / print).
 * Must be placed inside an element with the `@container` class.
 */
export const FamilyCard = forwardRef(function FamilyCard({ record, forExport = false }, ref) {
  const testId = (id) => (forExport ? undefined : id);
  return (
    <article
      ref={ref}
      className="fc-card"
      data-testid={testId("family-card")}
      aria-label={forExport ? undefined : "ফ্যামিলি কার্ড — উপকারভোগীর তথ্য"}
    >
      {/* ---------- header ---------- */}
      <header className="fc-head relative flex flex-col gap-4 px-5 py-5 @xl:flex-row @xl:items-center @xl:justify-between @xl:px-9 @xl:py-7">
        <div className="flex items-center gap-3.5 @xl:gap-5">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/35 @xl:h-16 @xl:w-16">
            <CreditCard className="h-6 w-6 @xl:h-8 @xl:w-8" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[28px] font-bold leading-tight @xl:text-[40px]">ফ্যামিলি কার্ড</h2>
            <p className="text-[15px] font-medium text-brand-100 @xl:text-[20px]">উপকারভোগীর তথ্য</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 @xl:flex-col @xl:items-end">
          <Chip>তথ্যমূলক রেকর্ড</Chip>
          <span className="text-[13px] text-brand-100 @xl:text-[15px]">রেকর্ড আইডি: {record.id}</span>
        </div>
      </header>
      <div className="h-1.5 bg-gradient-to-r from-accent-600 via-accent-500 to-accent-600" aria-hidden="true" />

      <div className="px-4 pb-5 pt-6 @xl:px-9 @xl:pb-7 @xl:pt-8">
        {/* ---------- beneficiary ---------- */}
        <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-brand-700 to-brand-900 p-4 text-white shadow-md ring-1 ring-brand-950/20 @xl:gap-6 @xl:p-6">
          <span
            className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-white to-brand-100 text-[32px] font-bold text-brand-800 ring-4 ring-white/25 @xl:h-24 @xl:w-24 @xl:text-[48px]"
            aria-hidden="true"
          >
            {monogram(record.beneficiaryName)}
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-brand-100 @xl:text-[17px]">কার্ডপ্রাপ্ত নারীর নাম</p>
            <p className="mt-0.5 break-words text-[26px] font-bold leading-tight @xl:text-[38px]" data-testid={testId("card-name")}>
              {record.beneficiaryName || MISSING}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Chip>ক্রমিক {record.serialNumber}</Chip>
              {record.ward && <Chip>ওয়ার্ড নং {record.ward}</Chip>}
              {record.religion && <Chip>{record.religion}</Chip>}
            </div>
          </div>
        </div>

        {/* ---------- details ---------- */}
        <div className="mt-4 grid gap-4 @xl:mt-5 @xl:grid-cols-2 @xl:gap-5">
          <Panel title="পারিবারিক তথ্য">
            <Item icon={User} label="পিতার নাম" value={record.fatherName} />
            <Item icon={UserRound} label="মাতার নাম" value={record.motherName} />
            <Item icon={Flower2} label="ধর্ম" value={record.religion} />
          </Panel>
          <Panel title="ঠিকানা">
            <Item icon={Landmark} label="জেলা" value={record.district} />
            <Item icon={MapPin} label="উপজেলা" value={record.upazila} />
            <Item icon={Home} label="ইউনিয়ন" value={record.union} />
            <Item icon={MapPinned} label="ওয়ার্ড" value={record.ward && `ওয়ার্ড নং ${record.ward}`} />
          </Panel>
          <Panel title="তালিকার তথ্য" className="@xl:col-span-2">
            <div className="@xl:grid @xl:grid-cols-2 @xl:gap-x-8 @xl:[&>div]:border-b-0">
              <Item icon={Hash} label="তালিকার ক্রমিক নং" value={record.serialNumber} />
              <Item icon={Fingerprint} label="আবেদন আইডি" value={record.applicationId} mono />
            </div>
          </Panel>
        </div>

        {/* ---------- footer ---------- */}
        <footer className="mt-5 rounded-2xl bg-brand-50 px-4 py-3.5 text-[13px] leading-relaxed text-slate-600 ring-1 ring-brand-100 @xl:mt-6 @xl:px-6 @xl:py-4 @xl:text-[15px]">
          <p className="flex items-start gap-2 font-semibold text-brand-800">
            <BadgeInfo className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
            তথ্যসূত্র: ফ্যামিলি কার্ড উপকারভোগীর মূল তালিকা
          </p>
          <p className="mt-1">
            এটি একটি তথ্যমূলক রেকর্ড মাত্র — সরকার কর্তৃক প্রদত্ত পরিচয়পত্র, অনুমোদন বা যোগ্যতার প্রমাণ নয়। (উৎস: খসড়া তালিকা - ১ম পর্যায়)
          </p>
        </footer>
      </div>
    </article>
  );
});

/**
 * On screen: a fluid, responsive card.
 * For image export / print: an identical card rendered at a fixed 860px width, kept off-screen,
 * so the downloaded image is always the same size and quality - on any device.
 */
export function FamilyCardPreview({ record, cardRef }) {
  return (
    <div id="print-area">
      <div className="fc-fluid mx-auto w-full" style={{ maxWidth: EXPORT_WIDTH }}>
        <div className="@container rounded-[28px] shadow-lift">
          <FamilyCard record={record} />
        </div>
      </div>
      <div className="fc-fixed" aria-hidden="true" style={{ width: EXPORT_WIDTH }}>
        <div className="@container" style={{ width: EXPORT_WIDTH }}>
          <FamilyCard ref={cardRef} record={record} forExport />
        </div>
      </div>
    </div>
  );
}

export default FamilyCard;
