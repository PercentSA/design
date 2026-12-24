"use client";

import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PencilLine, StickyNote } from "lucide-react";
import { cn } from "../lib/cn";
import { formatDuration, parseDuration } from "../lib/duration";
import { useDir, useStrings } from "../provider";
import type { PlainDate } from "../saudi/calendar";
import { SegmentedControl } from "./actions";
import { StatusDot, type StatusDotStatus } from "./feedback";
import { Input } from "./inputs";
import { Tooltip } from "./overlays";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type WeekGridRow = { id: string; label: ReactNode; description?: ReactNode };
export type WeekGridDay = { date: PlainDate; label: ReactNode; today?: boolean; off?: boolean };
export type WeekGridCell = {
  minutes: number;
  /** A dot in the colour of a StatusDot; `label` says the same in words. */
  mark?: { tone: StatusDotStatus; label: string };
  /** A small sign; the text shows in a tooltip. */
  note?: string;
  readOnly?: boolean;
  invalid?: boolean;
};

/** A typed text that is not saved yet. `base` is the value it was typed over: another value from outside drops it. */
type Draft = { text: string; base: number | undefined; bad?: boolean };

const ICON_BUTTON =
  "grid size-6 shrink-0 place-items-center rounded-control text-fg-3 transition-colors hover:bg-surface-2 hover:text-fg disabled:opacity-50";
const MIDDLE = "flex min-h-(--p-control-h) flex-col justify-center";

function NoteSign({ note }: { note: string }) {
  const s = useStrings();
  const [open, setOpen] = useState(false);
  return (
    <Tooltip content={note} open={open} onOpenChange={setOpen}>
      <button
        type="button"
        aria-label={`${s.cellNote}: ${note}`}
        className={ICON_BUTTON}
        // A tap opens the text too: a tooltip alone needs a pointer or the keyboard.
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        <StickyNote aria-hidden className="size-3.5" />
      </button>
    </Tooltip>
  );
}

/**
 * Time per row and day of a week, typed into the cells, with a total for each row, each day and the week.
 * Controlled: a cell is read when the focus leaves it, and `onChange` gets minutes (null: emptied). A text that cannot
 * be read stays with an error and `onChange` is not called (the forms of `parseDuration`; 24:00 at most).
 * Keys: the arrows move between the cells that can change (left and right follow the direction of the page; inside a text
 * they move the cursor until its end), Enter goes down, Tab goes on, Escape restores the value.
 * Below 640 px one day shows, with a day switch.
 */
export function WeekGrid({
  rows,
  days,
  cells,
  onChange,
  onOpen,
  caption,
  disabled,
  addRow,
  className,
}: {
  rows: WeekGridRow[];
  /** The 7 days, in order. */
  days: WeekGridDay[];
  /** By row id, then by day date. A missing cell is empty. */
  cells: Record<string, Record<string, WeekGridCell>>;
  onChange: (rowId: string, date: PlainDate, minutes: number | null) => void;
  /** Gives each cell a button for its details. */
  onOpen?: (rowId: string, date: PlainDate) => void;
  caption: ReactNode;
  disabled?: boolean;
  /** Under the table, for example a button that adds a row. */
  addRow?: ReactNode;
  className?: string;
}) {
  const s = useStrings();
  const rtl = useDir() === "rtl";
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [picked, setPicked] = useState<string>();
  // The day of the phone view: the chosen one, else today, else the first.
  const shown = (days.find((d) => d.date === picked) ?? days.find((d) => d.today) ?? days[0])?.date;
  const phoneHidden = (date: string) => date !== shown && "max-sm:hidden";

  const cellAt = (r: number, d: number) => cells[rows[r]!.id]?.[days[d]!.date];
  const keyOf = (r: number, d: number) => `${rows[r]!.id}\n${days[d]!.date}`;
  const draftAt = (r: number, d: number) => {
    const draft = drafts[keyOf(r, d)];
    return draft && draft.base === cellAt(r, d)?.minutes ? draft : undefined;
  };
  const setDraft = (key: string, draft?: Draft) =>
    setDrafts((all) => {
      const next = { ...all };
      if (draft) next[key] = draft;
      else delete next[key];
      return next;
    });
  const editable = (r: number, d: number) => !disabled && !cellAt(r, d)?.readOnly;
  const errorText = s.durationError(formatDuration(1440));

  const commit = (r: number, d: number) => {
    const draft = draftAt(r, d);
    if (!draft || !editable(r, d)) return;
    const text = draft.text.trim();
    const next = text === "" ? null : parseDuration(text);
    if (text !== "" && next === null) return setDraft(keyOf(r, d), { ...draft, bad: true });
    setDraft(keyOf(r, d));
    if (next !== (cellAt(r, d)?.minutes ?? null)) onChange(rows[r]!.id, days[d]!.date, next);
  };

  /** Goes to the next cell that can change in this direction. False: there is none. */
  const move = (r: number, d: number, down: number, on: number) => {
    for (let i = r + down, j = d + on; rows[i] && days[j]; i += down, j += on) {
      if (!editable(i, j)) continue;
      // On a phone only one day shows: its field takes the focus only when it shows.
      flushSync(() => setPicked(days[j]!.date));
      const field = root.current!.querySelector<HTMLInputElement>(`input[data-cell="${i}-${j}"]`)!;
      field.focus();
      field.select();
      return true;
    }
    return false;
  };

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>, r: number, d: number) => {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (e.key === "Escape") {
      if (!draftAt(r, d)) return;
      e.preventDefault();
      const field = e.currentTarget;
      flushSync(() => setDraft(keyOf(r, d)));
      field.select();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (!move(r, d, 1, 0)) commit(r, d);
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      move(r, d, e.key === "ArrowDown" ? 1 : -1, 0);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const right = e.key === "ArrowRight";
      const { selectionStart: from, selectionEnd: to, value } = e.currentTarget;
      // The field is left to right. With the whole text chosen, or the cursor at that end, the arrow leaves the cell.
      const all = from === 0 && to === value.length;
      const atEnd = from === to && from === (right ? value.length : 0);
      if ((all || atEnd) && move(r, d, 0, right !== rtl ? 1 : -1)) e.preventDefault();
    }
  };

  const sum = (list: (number | undefined)[]) => formatDuration(list.reduce<number>((n, m) => n + (m ?? 0), 0));
  const bad: { r: number; d: number }[] = [];
  // One sign or button anywhere gives every cell their place, so the fields have one size.
  const signs = !!onOpen || rows.some((_, r) => days.some((_, d) => cellAt(r, d)?.mark || cellAt(r, d)?.note));

  const body = rows.map((row, r) => (
    <TableRow key={row.id}>
      <TableHead scope="row" className="min-w-24 py-2 align-top">
        <div className={MIDDLE}>
          <span id={`${id}r${r}`} className="font-medium">
            {row.label}
          </span>
          {row.description && <span className="text-xs text-fg-3">{row.description}</span>}
        </div>
      </TableHead>
      {days.map((day, d) => {
        const cell = cellAt(r, d);
        const draft = draftAt(r, d);
        const text = draft?.text ?? (cell ? formatDuration(cell.minutes) : "");
        const failed = !!draft?.bad && editable(r, d);
        if (failed) bad.push({ r, d });
        const markId = cell?.mark ? `${id}m${r}-${d}` : undefined;
        return (
          <TableCell key={day.date} align="center" className={cn("px-0.5 py-2 align-top", day.off && "bg-surface", phoneHidden(day.date))}>
            <div className="flex flex-col items-center gap-1 max-sm:flex-row max-sm:justify-end max-sm:gap-2.5">
              {cell?.readOnly ? (
                <span className={cn("flex h-(--p-control-h) w-full min-w-12 items-center justify-center rounded-field border text-fg-2 tabular-nums", cell.invalid ? "border-danger" : "border-transparent")}>
                  {text || <span aria-hidden>–</span>}
                  {cell.invalid && <span className="sr-only">, {s.invalidValue}</span>}
                </span>
              ) : (
                <Input
                  data-cell={`${r}-${d}`}
                  dir="ltr"
                  inputMode="decimal"
                  autoComplete="off"
                  disabled={disabled}
                  value={text}
                  aria-labelledby={`${id}r${r} ${id}d${d}`}
                  aria-describedby={[markId, failed ? `${id}e${r}-${d}` : undefined].filter(Boolean).join(" ") || undefined}
                  aria-invalid={failed || cell?.invalid || undefined}
                  // A form around the grid does not submit while a text cannot be read.
                  ref={(el) => el?.setCustomValidity(failed ? errorText : "")}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => setDraft(keyOf(r, d), { text: e.target.value, base: cell?.minutes })}
                  onBlur={() => commit(r, d)}
                  onKeyDown={(e) => onKeyDown(e, r, d)}
                  className="min-w-12 px-0.5 text-center tabular-nums focus-visible:outline-offset-1"
                />
              )}
              {signs && (
                <span className="flex min-h-6 flex-wrap items-center justify-center gap-0.5 max-sm:w-16 max-sm:shrink-0 max-sm:flex-nowrap">
                  {cell?.mark && (
                    <span title={cell.mark.label} className="flex">
                      <StatusDot status={cell.mark.tone} still />
                      <span id={markId} className="sr-only">
                        {cell.mark.label}
                      </span>
                    </span>
                  )}
                  {cell?.note && <NoteSign note={cell.note} />}
                  {onOpen && (
                    <button
                      type="button"
                      data-open
                      disabled={disabled}
                      aria-labelledby={`${id}o ${id}r${r} ${id}d${d}`}
                      onClick={() => onOpen(row.id, day.date)}
                      className={ICON_BUTTON}
                    >
                      <PencilLine aria-hidden className="size-3.5" />
                    </button>
                  )}
                </span>
              )}
            </div>
          </TableCell>
        );
      })}
      <TableCell data-row-total align="center" className="px-1 py-2 align-top">
        <div className={cn(MIDDLE, "font-medium tabular-nums")}>{sum(days.map((_, d) => cellAt(r, d)?.minutes))}</div>
      </TableCell>
    </TableRow>
  ));

  return (
    <div ref={root} className={cn("flex min-w-0 flex-col gap-3", className)}>
      <SegmentedControl
        wrap
        aria-label={s.weekDays}
        value={shown}
        onValueChange={setPicked}
        options={days.map((d) => ({ value: d.date, label: d.label }))}
        className="w-full sm:hidden [&>button]:flex-1 [&>button]:px-1"
      />
      <Table caption={caption}>
        <TableHeader>
          <TableRow>
            <td />
            {days.map((day, d) => (
              <TableHead
                key={day.date}
                data-day={day.date}
                align="center"
                wrap
                aria-current={day.today ? "date" : undefined}
                className={cn("px-0.5", day.off && "bg-surface", day.today && "border-b-2 border-fg font-semibold text-fg", phoneHidden(day.date))}
              >
                <span id={`${id}d${d}`}>{day.label}</span>
                {day.today && <span className="sr-only">, {s.today}</span>}
                {day.off && <span className="sr-only">, {s.dayOff}</span>}
              </TableHead>
            ))}
            <TableHead align="center" className="px-1">
              {s.total}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {body}
          {rows.length === 0 && (
            <TableRow>
              <TableCell colSpan={days.length + 2} align="center" className="py-6 text-fg-3">
                {s.noItems}
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        <tfoot className="border-t border-line-strong">
          <tr>
            <TableHead scope="row" className="font-semibold">
              {s.total}
            </TableHead>
            {days.map((day, d) => (
              <TableCell key={day.date} data-day-total align="center" className={cn("px-0.5 font-medium tabular-nums", day.off && "bg-surface", phoneHidden(day.date))}>
                {sum(rows.map((_, r) => cellAt(r, d)?.minutes))}
              </TableCell>
            ))}
            <TableCell data-week-total align="center" className="px-1 font-semibold tabular-nums">
              {sum(rows.flatMap((_, r) => days.map((_, d) => cellAt(r, d)?.minutes)))}
            </TableCell>
          </tr>
        </tfoot>
      </Table>
      <span id={`${id}o`} hidden>
        {s.cellDetails}
      </span>
      <div role="alert" className={bad.length ? "grid gap-1 text-sm text-danger" : "sr-only"}>
        {bad.map(({ r, d }) => (
          // A day label of two lines reads as one here.
          <p key={keyOf(r, d)} id={`${id}e${r}-${d}`} className="**:inline">
            {rows[r]!.label}
            {s.listSeparator}
            {days[d]!.label}: {errorText}
          </p>
        ))}
      </div>
      {addRow && <div className="self-start">{addRow}</div>}
    </div>
  );
}
