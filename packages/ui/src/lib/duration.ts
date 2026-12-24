import { toWesternDigits } from "../saudi/digits";

/** Minutes as "7:30", rounded to a whole minute; "-0:30" below zero. */
export function formatDuration(minutes: number) {
  const m = Math.round(Math.abs(minutes));
  return `${minutes < 0 && m ? "-" : ""}${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
}

/**
 * A duration as a person types it, in minutes, or null when it cannot be read or is longer than `max` (default 24 hours).
 * "7:30"; "7.5" and "7,5" (hours); "730" and "1015" (hours and minutes); "7" (hours). Arabic digits too.
 */
export function parseDuration(text: string, max = 1440): number | null {
  const t = toWesternDigits(text).replace(/\p{Bidi_Control}/gu, "").replace(/[٫،]/g, ".").replace(/\s*:\s*/, ":").trim();
  let m: RegExpExecArray | null;
  let minutes: number;
  if ((m = /^(\d+):([0-5]\d)$/.exec(t)) || (m = /^(\d{1,2})([0-5]\d)$/.exec(t))) minutes = Number(m[1]) * 60 + Number(m[2]);
  else if (/^\d{1,2}$/.test(t)) minutes = Number(t) * 60;
  else if (/^\d*[.,]\d+$/.test(t)) minutes = Math.round(Number(t.replace(",", ".")) * 60);
  else return null;
  return minutes <= max ? minutes : null;
}
