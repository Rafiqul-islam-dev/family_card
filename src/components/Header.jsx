import { CreditCard, ShieldCheck } from "lucide-react";

export default function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-brand-100 bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="/" className="flex items-center gap-3" aria-label="ফ্যামিলি কার্ড — প্রথম পাতা">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-soft">
            <CreditCard className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block whitespace-nowrap text-xl font-bold text-brand-800">ফ্যামিলি কার্ড</span>
            <span className="hidden text-xs text-slate-500 sm:block">উপকারভোগী তথ্য অনুসন্ধান</span>
          </span>
        </a>
        <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">স্থানীয় ব্যবহার · সার্ভারে তথ্য পাঠানো হয় না</span>
          <span className="sm:hidden">স্থানীয় ব্যবহার</span>
        </span>
      </div>
    </header>
  );
}
