"use client";

import { useId, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { cn } from "../lib/cn";
import { useStrings } from "../provider";
import { TimeText } from "./time-text";

export type UsagePart = { label: ReactNode; value: number; tone: "used" | "held" };

export type UsageMeterProps = {
  label: ReactNode;
  /** `null` (or NaN, Infinity): no data. With `parts`, the value is their sum. */
  value: number | null;
  max?: number;
  parts?: UsagePart[];
  limit?: { value: number; label?: ReactNode };
  /** Default: the percent of `max`, for example "42%" (Western digits in both languages). */
  format?: (n: number) => string;
  /** When the value was read. */
  at?: Date;
  /** The value is old: the bar is muted and the data line warns. */
  stale?: boolean;
  hint?: ReactNode;
  /** The label text is for screen readers only (the meter keeps its name). For a meter that is the value of a summary fact with its own visible label. */
  hideLabel?: boolean;
  /** The value text is for screen readers only (`aria-valuetext` stays). For a meter whose value shows in the layout in another way. */
  hideValue?: boolean;
  className?: string;
};

const pct = (n: number, max: number) => Math.min(100, Math.max(0, (n / max) * 100));
// A bad `max` never reaches the math: the meter shows no data.
// Parts of one tone step down in strength, in order, so that they differ without a new color (shade 1 to 4; more parts stay at 4).
const USED = ["bg-primary", "bg-primary/70", "bg-primary/50", "bg-primary/35"];
const STRENGTH = [100, 70, 50, 35];
// Diagonal stripes over a light fill: the held part differs by pattern, not only by color. Later shades fade the whole part.
const stripes = (shade: number) => ({
  backgroundImage: "repeating-linear-gradient(135deg, var(--p-primary) 0 2px, transparent 2px 5px)",
  opacity: STRENGTH[shade - 1]! / 100,
});

/** How much of a limit is in use: a bar with an optional limit line, stacked used and held parts, and an old-data state. */
export function UsageMeter({ label, value, max = 100, parts, limit, format, at, stale, hint, hideLabel, hideValue, className }: UsageMeterProps) {
  const s = useStrings();
  const id = useId();
  const fmt = format ?? ((n: number) => `${Math.round((n / max) * 100)}%`);
  const total = parts ? parts.reduce((sum, p) => sum + p.value, 0) : value;
  const hasData = total !== null && Number.isFinite(total) && Number.isFinite(max) && max > 0;
  const over = hasData && !!limit && total > limit.value;
  // Each segment is cut so that the segments together never pass the track.
  let room = 100;
  const segments = !hasData
    ? []
    : (parts ?? [{ label, value: total, tone: "used" as const }]).map((p) => {
        const w = Math.min(room, pct(p.value, max));
        room -= w;
        return { ...p, w };
      });
  // Shade of each part: its place among the parts of the same tone, from 1 to 4.
  const count = { used: 0, held: 0 };
  const shade = (parts ?? segments).map((p) => Math.min(4, ++count[p.tone]));
  return (
    <div className={cn("grid gap-1.5", className)}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span id={id} className={hideLabel ? "sr-only" : "text-fg-3"}>{label}</span>
        {/* With hideValue the warning stays visible: the bar color must not be its only sign. */}
        <span className={cn("inline-flex items-center gap-1 font-medium", over ? "text-warning" : "text-fg")}>
          {over && (
            <span data-over className="inline-flex items-center gap-1 text-xs">
              <TriangleAlert aria-hidden className="size-3.5" />
              {s.aboveLimit}
            </span>
          )}
          <span data-value className={cn("tabular-nums", hideValue && "sr-only", over ? "text-warning" : "text-fg")}>
            {hasData ? <bdi dir="ltr">{fmt(total)}</bdi> : <span className="text-fg-3">{s.noData}</span>}
          </span>
        </span>
      </div>
      <div
        data-track
        // No data: no meter role (a meter needs a value); the "No data" text above says it.
        role={hasData ? "meter" : undefined}
        aria-hidden={hasData ? undefined : true}
        aria-labelledby={hasData ? id : undefined}
        aria-valuemin={hasData ? 0 : undefined}
        aria-valuemax={hasData ? max : undefined}
        aria-valuenow={hasData ? Math.min(Math.max(total, 0), max) : undefined}
        aria-valuetext={hasData ? fmt(total) : undefined}
        className={cn("relative h-2 rounded-pill bg-fg/10", stale && "opacity-50")}
      >
        <div className="flex h-full overflow-hidden rounded-pill">
          {segments.map((p, i) => (
            <div
              key={i}
              data-fill
              data-shade={shade[i]}
              style={{ inlineSize: `${p.w}%`, ...(p.tone === "held" ? stripes(shade[i]!) : null) }}
              className={cn("h-full", p.tone === "held" ? "bg-primary/40" : over ? "bg-warning" : USED[shade[i]! - 1])}
            />
          ))}
        </div>
        {limit && hasData && (
          <span data-limit aria-hidden style={{ insetInlineStart: `${pct(limit.value, max)}%` }} className="absolute -top-1 -bottom-1 w-0.5 -translate-x-1/2 bg-fg rtl:translate-x-1/2" />
        )}
      </div>
      {hasData && (limit?.label || parts) && (
        <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-fg-3">
          {parts?.map((p, i) => (
            <li key={i} className="inline-flex items-center gap-1.5">
              <span aria-hidden data-swatch data-shade={shade[i]} style={p.tone === "held" ? stripes(shade[i]!) : undefined} className={cn("size-2 rounded-sm", p.tone === "held" ? "bg-primary/40" : USED[shade[i]! - 1])} />
              {p.label} <bdi dir="ltr" className="tabular-nums">{fmt(p.value)}</bdi>
            </li>
          ))}
          {limit?.label && (
            <li className="inline-flex items-center gap-1.5">
              <span aria-hidden className="h-3 w-0.5 bg-fg" />
              <bdi>{limit.label}</bdi>
            </li>
          )}
        </ul>
      )}
      {(at || stale) && (
        <p data-line className={cn("text-xs", stale ? "text-warning" : "text-fg-3")}>
          {stale ? s.fromLastReport : s.updated}
          {at && <> <TimeText value={at} ago /></>}
        </p>
      )}
      {hint && <p className="text-xs text-fg-3">{hint}</p>}
    </div>
  );
}
