import type { Lang } from "../i18n/localized";
import { STRINGS, type Strings } from "../i18n/strings";

export type DateInput = Date | string | number | null | undefined;
export type DateTimeStyle = "short" | "full" | "numeric" | "export";
type Kind = "instant" | "date" | "time";
/** The 12-hour clock (3:05 PM) or the 24-hour clock (15:05). */
export type HourCycle = "h12" | "h23";
/** "5 minutes ago" or "5 min ago" (English only). */
export type AgoForm = "long" | "short";
/** A day or time of another year: "28/02/2027" or "28 February 2027". */
export type OtherYearForm = "numeric" | "words";

const ZONE = "Asia/Riyadh";
const DAY = 86_400_000;
const DAY_ONLY = /^\d{4}-\d{2}-\d{2}$/;
// A database "timestamp without time zone" holds UTC: read it as UTC, so the server and the browser agree.
const ZONELESS = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;
const MARKS = /[‎‏؜]/g;

/** The instant, and whether the input is a calendar day. Null for empty or bad input. */
function read(value: DateInput): { date: Date; day: boolean } | null {
  if (value == null || value === "") return null;
  // A calendar day is noon UTC, read in UTC: never shifted to another day.
  if (typeof value === "string" && DAY_ONLY.test(value)) return { date: new Date(`${value}T12:00:00Z`), day: true };
  const date = new Date(typeof value === "string" && ZONELESS.test(value) ? `${value.replace(" ", "T")}Z` : value);
  return Number.isNaN(date.getTime()) ? null : { date, day: false };
}

const cache = new Map<string, Intl.DateTimeFormat>();
const formatter = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const key = locale + JSON.stringify(options);
  let f = cache.get(key);
  if (!f) cache.set(key, (f = new Intl.DateTimeFormat(locale, options)));
  return f;
};
const parts = (f: Intl.DateTimeFormat, date: Date) => Object.fromEntries(f.formatToParts(date).map((p) => [p.type, p.value]));
// Gregorian calendar and Western digits in Arabic; en-US for "AM"/"PM".
const locale = (lang: Lang) => (lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-US");

/** "ص"/"م" or "AM"/"PM". */
const period = (lang: Lang, pm: boolean) =>
  parts(formatter(locale(lang), { hour: "numeric", hour12: true, timeZone: "UTC" }), new Date(Date.UTC(2000, 0, 1, pm ? 15 : 9))).dayPeriod!;

/** Numbers and names of a date in a zone, built from parts: no direction marks. */
function clock(date: Date, lang: Lang, timeZone: string, h23 = false) {
  const n = parts(
    formatter("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23", timeZone }),
    date,
  );
  const w = parts(formatter(locale(lang), { weekday: "long", month: "long", timeZone }), date);
  const h = Number(n.hour);
  const hm = `${h % 12 || 12}:${n.minute}`;
  return {
    ymd: `${n.year}-${n.month}-${n.day}`,
    year: n.year!,
    dayMonth: `${Number(n.day)} ${w.month}`,
    weekday: w.weekday!,
    numeric: `${n.day}/${n.month}/${n.year}`,
    time24: `${n.hour}:${n.minute}`,
    time: h23 ? `${n.hour}:${n.minute}` : `${hm} ${period(lang, h >= 12)}`,
    seconds: h23 ? `${n.hour}:${n.minute}:${n.second}` : `${hm}:${n.second} ${period(lang, h >= 12)}`,
  };
}

/**
 * A date or time in Riyadh time (or `timeZone`), 12-hour clock (`hourCycle: "h23"`: 24-hour, "15:45", no day-period word), Western digits, Gregorian calendar.
 * `short`: today "3:45 PM", yesterday and tomorrow "Yesterday 3:45 PM", this year "12 September, 3:45 PM",
 * other years "12/09/2025" (`otherYearForm: "words"`: "12 September 2025"). `full`: "Sunday 27 September 2026, 3:45:12 PM". `numeric`: "27/09/2026".
 * `kind="time"` (short style): the clock only, "3:45 PM". `export`: "2026-09-27 15:45" (24 h, sortable). A calendar day (`kind="date"`, or a "YYYY-MM-DD" string) has no time.
 * `inSentence`: the day word starts with a lower-case letter ("until tomorrow 3:45 PM"); Arabic and other forms do not change.
 * A date-time string without a zone is read as UTC. Empty or bad input gives "".
 */
export function formatDateTime(
  value: DateInput,
  {
    lang = "en",
    kind,
    style = "short",
    now,
    timeZone = ZONE,
    strings = STRINGS[lang],
    hourCycle = "h12",
    inSentence = false,
    otherYearForm = "numeric",
  }: { lang?: Lang; kind?: Kind; style?: DateTimeStyle; now?: Date; timeZone?: string; strings?: Strings; hourCycle?: HourCycle; inSentence?: boolean; otherYearForm?: OtherYearForm } = {},
): string {
  const r = read(value);
  if (!r) return "";
  const day = r.day || kind === "date";
  const c = clock(r.date, lang, r.day ? "UTC" : timeZone, hourCycle === "h23");
  const comma = lang === "ar" ? "،" : ",";
  if (style === "export") return day ? c.ymd : `${c.ymd} ${c.time24}`;
  if (style === "numeric") return c.numeric;
  if (style === "full") return `${c.weekday} ${c.dayMonth} ${c.year}${day ? "" : `${comma} ${c.seconds}`}`;
  if (kind === "time" && !day) return c.time;
  const today = clock(now ?? new Date(), lang, timeZone).ymd;
  const distance = Math.round((Date.parse(c.ymd) - Date.parse(today)) / DAY);
  const word = distance === 0 ? strings.today : distance === -1 ? strings.yesterday : distance === 1 ? strings.tomorrow : null;
  const w = word && inSentence ? word.charAt(0).toLocaleLowerCase(lang) + word.slice(1) : word;
  const otherYear = otherYearForm === "words" ? `${c.dayMonth} ${c.year}` : c.numeric;
  const thisYear = c.year === today.slice(0, 4);
  if (day) return w ?? (thisYear ? c.dayMonth : otherYear);
  if (distance === 0) return c.time;
  if (w) return `${w} ${c.time}`;
  return thisYear ? `${c.dayMonth}${comma} ${c.time}` : otherYear;
}

/** The value of `<time dateTime>`: "YYYY-MM-DD" for a calendar day, else the ISO instant. */
export function dateTimeAttribute(value: DateInput, kind?: Kind) {
  const r = read(value);
  if (!r) return "";
  return r.day || kind === "date" ? formatDateTime(value, { kind, style: "export" }) : r.date.toISOString();
}

const relative = new Map<Lang, Intl.RelativeTimeFormat>();

/** "now", "5 minutes ago", "yesterday", "2 months ago"; "الآن", "قبل 5 دقائق", "أمس", "قبل شهرين". `form: "short"` writes English minutes as "5 min ago"; Arabic does not change. */
export function formatRelative(value: DateInput, { lang = "en", now = new Date(), form = "long" }: { lang?: Lang; now?: Date; form?: AgoForm } = {}): string {
  const r = read(value);
  if (!r) return "";
  let f = relative.get(lang);
  if (!f) relative.set(lang, (f = new Intl.RelativeTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en", { numeric: "auto" })));
  const s = (r.date.getTime() - now.getTime()) / 1000;
  const days = s / 86_400;
  const [n, unit]: [number, Intl.RelativeTimeFormatUnit] =
    Math.abs(s) < 45
      ? [0, "second"]
      : Math.abs(s) < 3600
        ? [s / 60, "minute"]
        : Math.abs(s) < 86_400
          ? [s / 3600, "hour"]
          : Math.abs(days) < 30
            ? [days, "day"]
            : Math.abs(days) < 365
              ? [days / 30, "month"]
              : [days / 365, "year"];
  if (form === "short" && lang === "en" && unit === "minute") return n < 0 ? `${-Math.round(n)} min ago` : `in ${Math.round(n)} min`;
  return f.format(Math.round(n), unit).replace(MARKS, "");
}

/** A wall time "HH:mm[:ss]" (opening hours, appointment slots) on the 12-hour clock: "9:00 AM", "9:00 ص"; `hourCycle: "h23"` gives "09:00". */
export function formatTimeOfDay(time: string | null | undefined, { lang = "en", hourCycle = "h12" }: { lang?: Lang; hourCycle?: HourCycle } = {}): string {
  const m = /^(\d{1,2}):(\d{2})/.exec(time ?? "");
  const h = Number(m?.[1]);
  if (!m || h > 23) return "";
  if (hourCycle === "h23") return `${String(h).padStart(2, "0")}:${m[2]}`;
  return `${h % 12 || 12}:${m[2]} ${period(lang, h >= 12)}`;
}

/** A wall time "HH:mm" on the 12-hour clock: "18:30" → 6:30 PM, "00:30" → 12:30 AM, "12:00" → 12 PM. */
export function splitTime(time: string): { hour12: number; minute: number; pm: boolean } {
  const [h = 0, m = 0] = time.split(":").map((n) => Number(n) || 0);
  return { hour12: h % 12 || 12, minute: m, pm: h >= 12 };
}

/** A 12-hour time as "HH:mm" (24 hours): 12 AM is "00", 12 PM is "12". */
export function joinTime(hour12: number, minute: number, pm: boolean): string {
  return `${String((hour12 % 12) + (pm ? 12 : 0)).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}
