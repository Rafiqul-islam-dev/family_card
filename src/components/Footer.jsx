import { Info, Lock } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-brand-100 bg-white print:hidden">
      <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 sm:px-6 md:grid-cols-2">
        <div>
          <p className="text-lg font-bold text-brand-800">ফ্যামিলি কার্ড</p>
          <p className="mt-1 text-sm text-slate-600">ফ্যামিলি কার্ড উপকারভোগী তথ্য অনুসন্ধান</p>
          <p className="mt-3 flex items-start gap-2 text-sm text-slate-600">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
            <span>
              এখানকার তথ্য মূল তালিকা (খসড়া তালিকা - ১ম পর্যায়) থেকে নেওয়া একটি তথ্যমূলক রেকর্ড। এটি সরকার প্রদত্ত পরিচয়পত্র,
              অনুমোদন বা যোগ্যতার প্রমাণ নয়।
            </span>
          </p>
        </div>
        <div className="text-sm text-slate-600">
          <p className="flex items-start gap-2">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
            <span>
              এই তালিকায় প্রকৃত ব্যক্তির ব্যক্তিগত তথ্য আছে। অনুমতি ছাড়া তথ্য প্রকাশ, শেয়ার বা প্রকাশ্য ওয়েবসাইটে
              আপলোড করবেন না।
            </span>
          </p>
          <p className="mt-3 text-xs text-slate-400">সকল তথ্য এই ব্রাউজারেই প্রক্রিয়া করা হয়; কোনো তথ্য বাইরে পাঠানো হয় না।</p>
        </div>
      </div>
    </footer>
  );
}
