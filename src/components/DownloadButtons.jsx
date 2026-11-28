import { useState } from "react";
import { Check, Copy, FileImage, Image as ImageIcon, Loader2, Printer, TriangleAlert } from "lucide-react";
import { downloadCard, printCard } from "../utils/exportCard.js";

export function buildCopyText(r) {
  const line = (k, v) => `${k}: ${v || "উল্লেখ নেই"}`;
  return [
    "ফ্যামিলি কার্ড — উপকারভোগীর তথ্য",
    line("কার্ডপ্রাপ্ত নারীর নাম", r.beneficiaryName),
    line("পিতার নাম", r.fatherName),
    line("মাতার নাম", r.motherName),
    line("জেলা", r.district),
    line("উপজেলা", r.upazila),
    line("ইউনিয়ন", r.union),
    line("ওয়ার্ড", r.ward && `ওয়ার্ড নং ${r.ward}`),
    line("ধর্ম", r.religion),
    line("আবেদন আইডি", r.applicationId),
    line("তালিকার ক্রমিক নং", r.serialNumber),
    "তথ্যসূত্র: ফ্যামিলি কার্ড উপকারভোগীর মূল তালিকা (তথ্যমূলক রেকর্ড; সরকারি পরিচয়পত্র নয়)",
  ]
    .filter(Boolean)
    .join("\n");
}

async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for non-secure contexts / older mobile browsers
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    if (!ok) throw new Error("copy failed");
  }
}

function Btn({ children, onClick, busy, variant = "solid", testId }) {
  const base =
    "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-[15px] font-semibold sm:px-5 sm:text-base transition active:scale-[0.98] disabled:cursor-wait disabled:opacity-70";
  const styles =
    variant === "solid"
      ? "bg-gradient-to-r from-brand-600 to-brand-800 text-white shadow-soft hover:from-brand-700 hover:to-brand-900"
      : "border border-brand-300 bg-white text-brand-800 hover:bg-brand-50";
  return (
    <button type="button" onClick={onClick} disabled={busy} data-testid={testId} className={`${base} ${styles}`}>
      {children}
    </button>
  );
}

export default function DownloadButtons({ cardRef, record }) {
  const [busy, setBusy] = useState(null); // "png" | "jpg" | null
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const run = async (kind) => {
    setError("");
    setBusy(kind);
    try {
      await downloadCard(cardRef.current, record, kind);
    } catch (e) {
      console.error(e);
      setError("ছবি তৈরি করা যায়নি। পৃষ্ঠাটি রিফ্রেশ করে আবার চেষ্টা করুন, অথবা ‘প্রিন্ট’ ব্যবহার করে PDF হিসেবে সংরক্ষণ করুন।");
    } finally {
      setBusy(null);
    }
  };

  const copy = async () => {
    setError("");
    try {
      await copyToClipboard(buildCopyText(record));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("কপি করা যায়নি। অনুগ্রহ করে হাতে নির্বাচন করে কপি করুন।");
    }
  };

  return (
    <div className="print:hidden">
      <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap">
        <Btn onClick={() => run("png")} busy={busy !== null} testId="download-png">
          {busy === "png" ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <ImageIcon className="h-5 w-5" aria-hidden="true" />}
          Download PNG
        </Btn>
        <Btn onClick={() => run("jpg")} busy={busy !== null} testId="download-jpg">
          {busy === "jpg" ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : <FileImage className="h-5 w-5" aria-hidden="true" />}
          Download JPG
        </Btn>
        <Btn variant="outline" onClick={printCard} testId="print-card">
          <Printer className="h-5 w-5" aria-hidden="true" />
          Print Card
        </Btn>
        <Btn variant="outline" onClick={copy} testId="copy-details">
          {copied ? <Check className="h-5 w-5 text-brand-600" aria-hidden="true" /> : <Copy className="h-5 w-5" aria-hidden="true" />}
          {copied ? "কপি হয়েছে" : "তথ্য কপি করুন"}
        </Btn>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "তথ্য কপি হয়েছে" : ""}
      </p>
      {error && (
        <p role="alert" className="mt-3 flex items-start gap-2 rounded-xl bg-accent-50 p-3 text-sm text-accent-700 ring-1 ring-accent-100">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}
