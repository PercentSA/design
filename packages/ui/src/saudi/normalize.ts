import { toWesternDigits } from "./digits";

/** Digits only (Arabic digits converted), cut to `length`. For ID, CR, VAT, postal code fields. */
export const normalizeDigits = (raw: string, length?: number) => toWesternDigits(raw).replace(/\D/g, "").slice(0, length);

/** Western digits, «٫» as "." and the Arabic comma «،» as ",". */
export const westernMarks = (raw: string) => toWesternDigits(raw).replace(/٫/g, ".").replace(/،/g, ",");

/**
 * Removes the commas that group thousands: each has exactly three digits after it. One is enough when `single`; without it
 * (3 or 4 decimals, where "1,250" is 1.250) a "." or a second comma after it has to prove the grouping. No thousands stand after a zero: "0,500" is 0.5.
 */
export const ungroup = (text: string, single: boolean) =>
  text.replace(/^([^\d.,]*\d*[1-9]\d*)((?:,\d{3}(?!\d))+)(?=([.,]?))/, (whole, head: string, groups: string, next: string) =>
    single || groups.length > 4 || next ? head + groups.replace(/,/g, "") : whole,
  );

/** An amount as typed: Western digits, "." decimal point, no grouping, 2 decimals at most. */
export function normalizeAmount(raw: string) {
  // «٫» is a decimal mark. A comma is one too when the text has no "." («10,5» is 10.5, never 105), unless three digits follow
  // it («10,000» is 10000); next to a "." it groups thousands and is dropped («1,250.50» is 1250.50).
  const w = ungroup(westernMarks(raw).replace(/[^\d.,]/g, ""), true);
  const s = (w.includes(".") ? w : w.replace(/,/g, ".")).replace(/[^\d.]/g, "");
  const dot = s.indexOf(".");
  return dot < 0 ? s : s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "").slice(0, 2);
}

/**
 * A decimal number as typed, for `scale` decimals (0 to 4): Western digits, one ".", no grouping, no sign.
 * A leading "." stays while typing (the caret logic needs the same text on both sides of the caret); `DecimalInput` adds the 0 on blur.
 */
export function normalizeDecimal(raw: string, scale: 0 | 1 | 2 | 3 | 4) {
  const w = ungroup(westernMarks(raw).replace(/[^\d.,]/g, ""), scale <= 2);
  const s = (scale > 0 && !w.includes(".") ? w.replace(/,/g, ".") : w).replace(/[^\d.]/g, "");
  const dot = s.indexOf(".");
  if (dot < 0) return s;
  return scale === 0 ? s.slice(0, dot) : s.slice(0, dot + 1) + s.slice(dot + 1).replace(/\./g, "").slice(0, scale);
}

/** Compares two texts from normalizeDecimal without floating-point numbers. */
export function compareDecimal(a: string, b: string): -1 | 0 | 1 {
  const split = (t: string) => {
    const [i = "", f = ""] = t.split(".");
    return [i.replace(/^0+/, ""), f] as const;
  };
  const [ai, af] = split(a);
  const [bi, bf] = split(b);
  const width = Math.max(af.length, bf.length);
  const x = ai.padStart(Math.max(ai.length, bi.length), "0") + af.padEnd(width, "0");
  const y = bi.padStart(Math.max(ai.length, bi.length), "0") + bf.padEnd(width, "0");
  return x < y ? -1 : x > y ? 1 : 0;
}

/** normalizeAmount, keeping a leading minus sign when negative numbers are allowed. */
export const normalizeSignedAmount = (raw: string, allowNegative: boolean) =>
  (allowNegative && /^\s*[-\u2212]/.test(raw) ? "-" : "") + normalizeAmount(raw);

/**
 * The next (direction 1) or previous (-1) value on the step grid, kept in [min, max], without float noise (0.1 + 0.2).
 * The grid starts at `min` when given, else at 0; a value off the grid goes to the nearest grid value that way.
 */
export function stepNumber(value: number, step: number, direction: 1 | -1, { min = -Infinity, max = Infinity }: { min?: number; max?: number } = {}) {
  const base = Number.isFinite(min) ? min : 0;
  const decimals = Math.max(...[step, base].map((n) => (String(n).split(".")[1] ?? "").length));
  // Rounded so that 0.3 / 0.1 (2.9999…) counts as on the grid.
  const k = Number(((value - base) / step).toFixed(9));
  const next = base + (direction > 0 ? Math.floor(k) + 1 : Math.ceil(k) - 1) * step;
  return Math.min(max, Math.max(min, Number(next.toFixed(decimals))));
}

export function parseAmount(draft: string) {
  const n = Number.parseFloat(normalizeSignedAmount(draft, true));
  return Number.isFinite(n) ? n : null;
}

/**
 * A pasted or dropped number for a field with `scale` decimals: the number as the field writes it (Western digits, ".",
 * no grouping), or null when the text is not one plain number ("100 200" is two cells of a sheet; only a no-break space groups). Spaces and direction marks may be around it, and the
 * Riyal sign with `currency`.
 */
export function plainNumber(text: string, { scale, negative = false, currency = false }: { scale: number; negative?: boolean; currency?: boolean }) {
  let t = westernMarks(text).replace(/\p{Bidi_Control}/gu, "").trim();
  if (currency) t = t.replace(RIYAL, "").trim();
  const sign = negative && /^[-−]/.test(t) ? "-" : "";
  if (sign) t = t.slice(1).trimStart();
  // One comma and no "." is a decimal mark when the digits after it fit the scale («10,5»); else commas group thousands.
  if (scale > 0 && /^[^.,]*,[^.,]*$/.test(t) && t.split(",")[1]!.length <= scale) t = t.replace(",", ".");
  const m = /^([1-9]\d{0,2}(?:[,٬\u00a0\u202f]\d{3})+|\d*)(?:\.(\d*))?$/.exec(t);
  if (!m || !(m[1] || m[2])) return null;
  const fraction = m[2] ?? "";
  // Decimals that the field would cut off change the number; trailing zeros do not.
  if (/[1-9]/.test(fraction.slice(scale))) return null;
  const dot = m[2] === undefined || scale === 0 ? "" : ".";
  return sign + m[1]!.replace(/\D/g, "") + dot + fraction.slice(0, scale);
}

// The Riyal signs (U+20C1 and U+FDFC) and the written forms, before or after the number.
const RIYAL_FORMS = `(?:${String.fromCharCode(0x20c1)}|${String.fromCharCode(0xfdfc)}|ر\\.س\\.?|SAR)`;
const RIYAL = new RegExp(`^${RIYAL_FORMS}|${RIYAL_FORMS}$`, "i");

/** Upper case letters and Western digits, no spaces, 24 characters at most (Saudi IBAN length). */
export const normalizeIban = (raw: string) => toWesternDigits(raw).toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 24);

/** Text for search matching: no case, no accents or harakat, one form of alef, ta marbuta and ya. */
export const searchKey = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ًͯ-ٰٟ]/g, "")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .toLowerCase()
    .trim();
