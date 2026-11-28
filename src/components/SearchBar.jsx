import { Search, X } from "lucide-react";

export default function SearchBar({ value, onChange, onSubmit, onClear, inputRef }) {
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
      }}
      className="w-full"
    >
      <label htmlFor="search-input" className="sr-only">
        উপকারভোগীর নাম, পিতা/মাতার নাম, আবেদন আইডি বা ক্রমিক নং
      </label>
      <div className="flex flex-col gap-3 rounded-3xl bg-white p-2.5 shadow-lift ring-1 ring-brand-100 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-6 w-6 -translate-y-1/2 text-brand-600" aria-hidden="true" />
          <input
            id="search-input"
            ref={inputRef}
            type="search"
            inputMode="search"
            autoComplete="off"
            spellCheck="false"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="উপকারভোগীর নাম লিখে খুঁজুন..."
            className="h-14 w-full rounded-2xl bg-transparent pl-14 pr-12 text-lg text-slate-900 placeholder:text-slate-400 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
          />
          {value && (
            <button
              type="button"
              onClick={onClear}
              aria-label="অনুসন্ধান মুছুন"
              className="absolute right-3 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          )}
        </div>
        <button
          type="submit"
          className="inline-flex h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-800 px-8 text-lg font-semibold text-white shadow-soft transition hover:from-brand-700 hover:to-brand-900 hover:shadow-lift active:scale-[0.98]"
        >
          <Search className="h-5 w-5" aria-hidden="true" />
          খুঁজুন
        </button>
      </div>
    </form>
  );
}
