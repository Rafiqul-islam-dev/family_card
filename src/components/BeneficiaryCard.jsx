import { ChevronRight, Hash, MapPin, User, UserRound } from "lucide-react";
import { MATCH } from "../utils/search.js";

const MISSING = "উল্লেখ নেই";

function Row({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-2 text-sm">
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500" aria-hidden="true" />
      <span className="text-slate-500">{label}:</span>
      <span className="font-medium text-slate-800">{value || MISSING}</span>
    </div>
  );
}

export default function BeneficiaryCard({ record, match, onOpen }) {
  const similar = match?.type === MATCH.SIMILAR;
  const viaOtherField = match && match.field && match.field !== "নারী প্রধানের নাম" && match.type !== MATCH.SIMILAR;

  return (
    <article
      className="flex h-full w-full flex-col rounded-2xl bg-white p-5 shadow-soft ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:shadow-lift"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-xl font-bold leading-snug text-brand-900">{record.beneficiaryName || MISSING}</h3>
        <span className="shrink-0 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-800 ring-1 ring-brand-200">
          ক্রমিক {record.serialNumber}
        </span>
      </div>

      {(similar || viaOtherField) && (
        <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-lg bg-sky-50 px-2.5 py-1 text-xs text-sky-800 ring-1 ring-sky-200">
          {similar
            ? "সম্ভাব্য মিল — বানান কাছাকাছি, নিশ্চিত পরিচয় নয়"
            : `মিলেছে: ${match.field}`}
        </p>
      )}

      <div className="mb-5 mt-4 grid gap-2">
        <Row icon={User} label="পিতার নাম" value={record.fatherName} />
        <Row icon={UserRound} label="মাতার নাম" value={record.motherName} />
        <Row icon={MapPin} label="ইউনিয়ন" value={record.union} />
        <Row icon={MapPin} label="ওয়ার্ড" value={record.ward && `ওয়ার্ড নং ${record.ward}`} />
        <Row icon={Hash} label="ক্রমিক নং" value={record.serialNumber} />
      </div>

      <button
        type="button"
        onClick={() => onOpen(record)}
        className="group mt-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2.5 font-semibold text-white transition hover:bg-brand-800 active:scale-[0.98]"
      >
        বিস্তারিত দেখুন
        <ChevronRight className="h-5 w-5 transition group-hover:translate-x-0.5" aria-hidden="true" />
      </button>
    </article>
  );
}
