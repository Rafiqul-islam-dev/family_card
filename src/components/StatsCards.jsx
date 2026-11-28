import { Users, Landmark, MapPinned, BadgeCheck } from "lucide-react";
import { toBengaliDigits } from "../utils/normalizeBengali.js";

const ITEMS = [
  { key: "total", label: "মোট উপকারভোগী", icon: Users, tone: "from-brand-600 to-brand-800" },
  { key: "unions", label: "মোট ইউনিয়ন", icon: Landmark, tone: "from-emerald-500 to-brand-700" },
  { key: "wards", label: "মোট ওয়ার্ড", icon: MapPinned, tone: "from-teal-500 to-brand-700" },
  { key: "verified", label: "যাচাইকৃত রেকর্ড সংখ্যা", icon: BadgeCheck, tone: "from-lime-600 to-brand-700" },
];

export default function StatsCards({ stats }) {
  return (
    <section aria-label="সারসংক্ষেপ" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {ITEMS.map(({ key, label, icon: Icon, tone }) => (
        <div
          key={key}
          className="group flex items-center gap-3 rounded-2xl bg-white p-4 shadow-soft ring-1 ring-brand-100 transition hover:-translate-y-0.5 hover:shadow-lift sm:gap-4 sm:p-5"
        >
          <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br ${tone} text-white`}>
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-2xl font-bold leading-none text-brand-900 sm:text-3xl">{toBengaliDigits(stats[key])}</p>
            <p className="mt-1.5 text-sm text-slate-600">{label}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
