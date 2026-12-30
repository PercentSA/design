"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { cn } from "../lib/cn";
import { useLang, useStrings, useText } from "../provider";
import { partsOf, todayPlain, viewLabel, type DateRangePresetId, type PlainDate } from "../saudi/calendar";
import type { CalendarKind } from "../saudi/date";
import { periodOf, periodOptions, type Period, type PeriodKind } from "../saudi/period";
import { SegmentedControl } from "./actions";
import { DatePicker, DateRangePicker, shortDate } from "./calendar";
import { Select } from "./inputs";

const KINDS: PeriodKind[] = ["month", "quarter", "year", "custom"];
const noSubscribe = () => () => {};

/**
 * A report period: a month, quarter or year from a list (newest first), or a custom date range. `kinds` can add "day"
 * (a date field) and "week" (a list of weeks of 7 days from `weekStart`). `calendar="hijri"` gives Umm al-Qura months,
 * quarters (3 months) and years; the value stays Gregorian ISO days.
 * A kind switch keeps the end of the current period. A cleared custom range goes back to `clearTo` (default: this month).
 */
export function PeriodPicker({
  value,
  onValueChange,
  kinds = KINDS,
  today: todayProp,
  calendar = "gregorian",
  presets,
  weekStart,
  clearTo,
  className,
}: {
  value: Period;
  onValueChange: (period: Period) => void;
  kinds?: PeriodKind[];
  /** The day the lists end on (default: today in Riyadh). */
  today?: PlainDate;
  /** The calendar of the periods and the first calendar of a custom range. Default "gregorian". */
  calendar?: CalendarKind;
  /** Preset buttons of the custom range, as in DateRangePicker. Default: the DateRangePicker presets. */
  presets?: DateRangePresetId[];
  /** First day of the week, for "week" and in the calendars of "day" and "custom": 0 Sunday … 6 Saturday. Default 0. */
  weekStart?: number;
  /** The period a cleared custom range goes back to. Default: this month. */
  clearTo?: Period;
  className?: string;
}) {
  const s = useStrings();
  const t = useText();
  const lang = useLang();
  // The clock is read only in the browser: a server render (Next.js Cache Components) must not read it. The closed
  // list is not shown, so on the server it ends at the chosen period.
  const today = useSyncExternalStore(noSubscribe, () => todayProp ?? todayPlain(), () => todayProp ?? value.to);
  // The first day of a custom range whose end is not chosen yet: the calendar stays open for the end.
  const [start, setStart] = useState<PlainDate | null>(null);
  const names = { day: s.day, week: s.weekPeriod, month: s.month, quarter: s.quarter, year: s.year, custom: s.customPeriod };
  const label = (p: Period) => {
    const { year, month } = partsOf(p.from, calendar);
    const era = calendar === "hijri" ? ` ${s.hijriEra}` : "";
    // Left to right in both languages, as a range in DateRangePicker; the era follows in reading order.
    if (p.kind === "week") return <><span dir="ltr">{`${shortDate(p.from, calendar)} – ${shortDate(p.to, calendar)}`}</span>{era}</>;
    if (p.kind === "year") return `${year}${era}`;
    if (p.kind === "quarter") return `${s.quarterLabel((month + 2) / 3, year)}${era}`;
    return viewLabel({ calendar, year, month }, lang);
  };
  const { kind } = value;
  // Hijri months come from Intl day by day: build the list once per kind, day and calendar.
  const list = useMemo(() => (kind === "custom" || kind === "day" ? [] : periodOptions(kind, today, undefined, calendar, weekStart)), [kind, today, calendar, weekStart]);
  let options = list;
  // A value older (or newer) than the list still shows as its own option.
  if (kind !== "custom" && kind !== "day" && !options.some((p) => p.from === value.from)) options = [...options, value].sort((a, b) => (a.from < b.from ? 1 : -1));

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <SegmentedControl
        aria-label={s.periodKind}
        wrap
        value={kind}
        onValueChange={(k) => {
          setStart(null);
          onValueChange(k === "custom" ? { kind: "custom", from: value.from, to: value.to } : periodOf(k as Exclude<PeriodKind, "custom">, value.to, calendar, weekStart));
        }}
        options={kinds.map((k) => ({ value: k, label: t(names[k]) }))}
      />
      {kind === "custom" ? (
        <DateRangePicker
          value={start && value.from === start && value.to === start ? { from: start, to: null } : value}
          onValueChange={(range) => {
            setStart(range.to ? null : range.from);
            if (!range.from && !range.to) return onValueChange(clearTo ?? periodOf("month", today, calendar));
            onValueChange({ kind: "custom", from: range.from ?? range.to!, to: range.to ?? range.from! });
          }}
          defaultCalendar={calendar}
          presets={presets}
          weekStart={weekStart}
          className="w-64 max-w-full"
        />
      ) : kind === "day" ? (
        <DatePicker
          value={value.from}
          onValueChange={(day) => onValueChange(periodOf("day", day, calendar))}
          defaultCalendar={calendar}
          weekStart={weekStart}
          className="w-64 max-w-full"
        />
      ) : (
        <Select
          aria-label={names[kind]}
          value={value.from}
          valueText={label(value)}
          onValueChange={(from) => onValueChange(options.find((p) => p.from === from)!)}
          options={options.map((p) => ({ value: p.from, label: label(p) }))}
          // With very large text the label goes to a second line: a cut label loses its year.
          className="h-auto min-h-(--p-control-h) w-auto min-w-[min(11rem,100%)] [&>span:first-child]:line-clamp-none [&>span:first-child]:whitespace-normal"
        />
      )}
    </div>
  );
}
