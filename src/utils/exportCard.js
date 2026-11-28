import { toPng, toJpeg } from "html-to-image";

const PIXEL_RATIO = 3; // 3x -> ~2600px wide image for the 860px card

/** Wait until the Bengali web fonts are really loaded, otherwise the image falls back to a system font. */
async function ensureFonts() {
  if (!document.fonts) return;
  await Promise.all([
    document.fonts.load('400 16px "Noto Sans Bengali"', "ফ্যামিলি কার্ড"),
    document.fonts.load('500 16px "Noto Sans Bengali"', "ফ্যামিলি কার্ড"),
    document.fonts.load('600 16px "Noto Sans Bengali"', "ফ্যামিলি কার্ড"),
    document.fonts.load('700 16px "Noto Sans Bengali"', "ফ্যামিলি কার্ড"),
  ]);
  await document.fonts.ready;
}

const isSafari = () => /^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);

function options(node, extra = {}) {
  return {
    pixelRatio: PIXEL_RATIO,
    cacheBust: true,
    backgroundColor: "#ffffff",
    width: node.offsetWidth,
    height: node.offsetHeight,
    // The on-screen preview may be scaled down for small screens; the export must not be.
    style: { transform: "none", margin: "0" },
    ...extra,
  };
}

async function render(node, kind) {
  await ensureFonts();
  const fn = kind === "jpg" ? toJpeg : toPng;
  const opts = options(node, kind === "jpg" ? { quality: 0.95 } : {});
  // Safari renders images/fonts blank on the first pass; a warm-up pass fixes that.
  if (isSafari()) await fn(node, opts).catch(() => {});
  return fn(node, opts);
}

function triggerDownload(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export const fileNameFor = (record, ext) => `family-card-${record.id}.${ext}`;

/** Export the card node as PNG or JPG and start the browser download. Returns the data URL. */
export async function downloadCard(node, record, kind = "png") {
  if (!node) throw new Error("কার্ডটি পাওয়া যায়নি");
  const dataUrl = await render(node, kind);
  triggerDownload(dataUrl, fileNameFor(record, kind === "jpg" ? "jpg" : "png"));
  return dataUrl;
}

export function printCard() {
  window.print();
}
