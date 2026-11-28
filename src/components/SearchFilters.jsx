import { Filter, RotateCcw } from "lucide-react";

function Select({ id, label, value, onChange, options, allLabel, format = (v) => v }) {
  return (
    <div className="min-w-0 flex-1 sm:min-w-[10rem]">
      <label htmlFor={id} className="mb-1 block text-sm font-medium text-slate-600">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-base text-slate-800 shadow-sm transition hover:border-brand-300 focus:border-brand-500"
      >
        <option value="">{allLabel}</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {format(o)}
          </option>
        ))}
      </select>
    </div>
  );
}

export default function SearchFilters({ unions, wards, union, ward, onUnion, onWard, onReset, active }) {
  return (
    <div className="mt-5 flex flex-wrap items-end gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur-sm">
      <span className="hidden items-center gap-2 pb-2.5 text-sm font-medium text-white/90 sm:flex">
        <Filter className="h-4 w-4" aria-hidden="true" /> ফিল্টার
      </span>
      <div className="grid w-full flex-1 grid-cols-2 gap-3 sm:flex sm:w-auto [&_label]:text-white/90">
        <Select id="filter-union" label="ইউনিয়ন" value={union} onChange={onUnion} options={unions} allLabel="সব ইউনিয়ন" />
        <Select
          id="filter-ward"
          label="ওয়ার্ড"
          value={ward}
          onChange={onWard}
          options={wards}
          allLabel="সব ওয়ার্ড"
          format={(w) => `ওয়ার্ড নং ${w}`}
        />
      </div>
      <button
        type="button"
        onClick={onReset}
        disabled={!active}
        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl sm:w-auto border border-white/30 px-4 text-sm font-medium text-white transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <RotateCcw className="h-4 w-4" aria-hidden="true" />
        সব মুছুন
      </button>
    </div>
  );
}
