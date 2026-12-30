"use client";

import { useEffect, useId, useReducer, useRef, useState, type ComponentProps, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Check, Circle, CircleAlert, PencilLine, StickyNote, TriangleAlert, X } from "lucide-react";
import { cn } from "../lib/cn";
import { formatDuration, parseDuration } from "../lib/duration";
import { useDir, useStrings } from "../provider";
import type { PlainDate } from "../saudi/calendar";
import { SegmentedControl } from "./actions";
import type { StatusDotStatus } from "./feedback";
import { Input } from "./inputs";
import { Tooltip } from "./overlays";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

export type WeekGridRow = { id: string; label: ReactNode; description?: ReactNode };
export type WeekGridDay = { date: PlainDate; label: ReactNode; today?: boolean; off?: boolean };
export type WeekGridCell = {
  minutes: number;
  /** A sign in the colour of a StatusDot, with its own shape per tone; `label` says the same in words. */
  mark?: { tone: StatusDotStatus; label: string };
  /** A small sign; the text shows in a tooltip. */
  note?: string;
  readOnly?: boolean;
  invalid?: boolean;
};

/** A typed text that is not saved yet: the field has the focus, or the text cannot be read (`bad`, typed over `base`). */
type Draft = { text: string; base: number | undefined; bad?: boolean };

// A shape per tone, so that colour is not the only difference.
const MARK = {
  live: [Check, "text-live"],
  idle: [Circle, "text-fg-3"],
  warning: [TriangleAlert, "text-warning"],
  danger: [X, "text-danger"],
} as const;
const ICON_BUTTON = "grid size-6 shrink-0 place-items-center rounded-control text-fg-3 transition-colors hover:text-fg disabled:opacity-50";
// On the lower end corner of the field, when the pointer is on the cell or the focus is in it. On a phone it stands beside the field.
const DETAILS =
  "sm:absolute sm:-end-1 sm:-bottom-3 sm:z-10 sm:rounded-pill sm:border sm:border-line sm:bg-raised sm:pointer-events-none sm:opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:opacity-100 sm:group-focus-within:pointer-events-auto sm:group-focus-within:opacity-100";
const MIDDLE = "flex min-h-(--p-control-h) flex-col justify-center";
const WEEK_CELL = "border-s border-line px-1 @xs:ps-4 @xs:pe-3";
const ROW_HEAD = "px-1 @xs:px-3";

/** A field that leaves the page with the focus (another week, a removed row) gets no blur event: `onGone` reads its text. */
function CellField({ onGone, ...props }: ComponentProps<typeof Input> & { onGone: () => void }) {
  const gone = useRef(onGone);
  gone.current = onGone;
  useEffect(() => () => gone.current(), []);
  return <Input {...props} />;
}

/**
 * The mark and the note of a cell, in the top corners of the field, with one tooltip under the field for both.
 * The box covers the field and lets the pointer through; only the two signs take it.
 */
function Signs({ mark, note, tabbable, open, onOpenChange }: Pick<WeekGridCell, "mark" | "note"> & { tabbable: boolean; open: boolean; onOpenChange: (open: boolean) => void }) {
  const s = useStrings();
  const [Shape, colour] = mark ? MARK[mark.tone] : [null, ""];
  const show = {
    type: "button",
    tabIndex: tabbable ? 0 : -1,
    onPointerEnter: () => onOpenChange(true),
    // Kept from the box: its delayed open would close the tooltip that is open already. The box closes it, when the
    // pointer leaves the sign and the tooltip, and on blur.
    onPointerMove: (e: { stopPropagation: () => void }) => e.stopPropagation(),
    onFocus: () => onOpenChange(true),
    // A tap opens the text too: a tooltip alone needs a pointer or the keyboard.
    onClick: (e: { preventDefault: () => void }) => {
      e.preventDefault();
      onOpenChange(true);
    },
  } as const;
  return (
    <Tooltip
      side="bottom"
      open={open}
      // Only the signs open it (the box would open it from the whole field).
      onOpenChange={(next) => next || onOpenChange(false)}
      content={
        <span className="grid">
          {mark && <span>{mark.label}</span>}
          {note && <span>{note}</span>}
        </span>
      }
    >
      <span className="pointer-events-none absolute inset-0">
        {Shape && (
          <button {...show} aria-label={mark!.label} className={cn(ICON_BUTTON, "pointer-events-auto absolute start-0 top-0", colour)}>
            <Shape aria-hidden className="size-3" strokeWidth={3} />
          </button>
        )}
        {note && (
          <button {...show} aria-label={`${s.cellNote}: ${note}`} className={cn(ICON_BUTTON, "pointer-events-auto absolute end-0 top-0")}>
            <StickyNote aria-hidden className="size-3" />
          </button>
        )}
      </span>
    </Tooltip>
  );
}

/** Time without minutes shows as a dash; a screen reader hears "0:00". */
function Sum({ of }: { of: (number | undefined)[] }) {
  const minutes = of.reduce<number>((n, m) => n + (m ?? 0), 0);
  if (minutes) return formatDuration(minutes);
  return (
    <>
      <span aria-hidden className="font-normal text-fg-3">
        –
      </span>
      <span className="sr-only">{formatDuration(0)}</span>
    </>
  );
}

/**
 * Time per row and day of a week, typed into the cells, with a total for each row, each day and the week.
 * Controlled: a cell is read when the focus leaves it, and `onChange` gets minutes (null: emptied); update `cells` in
 * that call. A text that cannot be read stays with an error and `onChange` is not called (the forms of `parseDuration`;
 * 24:00 at most).
 * Keys: Tab goes from field to field, Alt+Enter opens the details (`onOpen`; without it, the mark and the note), the
 * arrows move between the cells that can change (left and right follow the direction of the page; inside a text they
 * move the cursor until its end), Enter goes down, Escape restores the value.
 * Below 640 px one day shows, with a day switch: keep the day labels short.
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
  // A store that is read at once, so that a text is saved one time, also by a field that leaves the page.
  const [drafts] = useState(() => new Map<string, Draft>());
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const focused = useRef<string>(undefined);
  const [tip, setTip] = useState<string>();
  const [picked, setPicked] = useState<string>();
  // The day of the phone view: the chosen one, else today, else the first.
  const shown = (days.find((d) => d.date === picked) ?? days.find((d) => d.today) ?? days[0])?.date;
  const phoneHidden = (date: string) => date !== shown && "max-sm:hidden";

  const cellAt = (r: number, d: number) => cells[rows[r]!.id]?.[days[d]!.date];
  const keyOf = (r: number, d: number) => `${rows[r]!.id}\n${days[d]!.date}`;
  const setDraft = (key: string, draft?: Draft) => {
    if (draft) drafts.set(key, draft);
    else drafts.delete(key);
    redraw();
  };
  const draftAt = (r: number, d: number) => {
    const key = keyOf(r, d);
    const draft = drafts.get(key);
    // A text that cannot be read waits for its person; another value from outside replaces it.
    if (draft?.bad && focused.current !== key && draft.base !== cellAt(r, d)?.minutes) {
      drafts.delete(key);
      return undefined;
    }
    return draft;
  };
  const editable = (r: number, d: number) => !disabled && !cellAt(r, d)?.readOnly;
  const errorText = s.durationError(formatDuration(1440));

  // Also while `disabled`: the text was typed before.
  const commit = (r: number, d: number) => {
    const key = keyOf(r, d);
    const draft = drafts.get(key);
    if (!draft) return;
    const text = draft.text.trim();
    const next = text === "" ? null : parseDuration(text);
    const minutes = cellAt(r, d)?.minutes;
    if (text !== "" && next === null) return setDraft(key, { ...draft, base: minutes, bad: true });
    setDraft(key);
    if (next !== (minutes ?? null)) onChange(rows[r]!.id, days[d]!.date, next);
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
    if (disabled || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const field = e.currentTarget;
    if (e.altKey) {
      const cell = cellAt(r, d);
      if (e.key !== "Enter" || !(onOpen || cell?.mark || cell?.note)) return;
      e.preventDefault();
      if (!onOpen) return setTip((t) => (t === keyOf(r, d) ? undefined : keyOf(r, d)));
      // Saved first, so the details show the typed value.
      flushSync(() => commit(r, d));
      field.select();
      onOpen(rows[r]!.id, days[d]!.date);
    } else if (e.key === "Escape") {
      if (!drafts.has(keyOf(r, d))) return;
      e.preventDefault();
      flushSync(() => setDraft(keyOf(r, d)));
      field.select();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (move(r, d, 1, 0)) return;
      flushSync(() => commit(r, d));
      field.select();
    } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
      e.preventDefault();
      move(r, d, e.key === "ArrowDown" ? 1 : -1, 0);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      const right = e.key === "ArrowRight";
      const { selectionStart: from, selectionEnd: to, value } = field;
      // The field is left to right. With the whole text chosen, or the cursor at that end, the arrow leaves the cell.
      const all = from === 0 && to === value.length;
      const atEnd = from === to && from === (right ? value.length : 0);
      if ((all || atEnd) && move(r, d, 0, right !== rtl ? 1 : -1)) e.preventDefault();
    }
  };

  // A form holds the send and looks for the first field with an error: on a phone its day may be hidden.
  const onInvalid = (e: FormEvent<HTMLInputElement>, date: string) => {
    const field = e.currentTarget;
    const first = Array.from(field.form?.elements ?? []).find((el) => (el as HTMLInputElement).validity?.valid === false);
    if (first !== field) return;
    flushSync(() => setPicked(date));
    field.focus();
  };

  const unread = new Map<string, { r: number; d: number }>();

  const body = rows.map((row, r) => (
    <TableRow key={row.id}>
      <TableHead scope="row" className={cn(ROW_HEAD, "py-1 align-top break-words")}>
        <div className={MIDDLE}>
          <span id={`${id}r${r}`} className="font-medium">
            {row.label}
          </span>
          {row.description && (
            <span id={`${id}s${r}`} className="text-xs text-fg-3">
              {row.description}
            </span>
          )}
        </div>
      </TableHead>
      {days.map((day, d) => {
        const key = keyOf(r, d);
        const cell = cellAt(r, d);
        const draft = draftAt(r, d);
        const text = draft?.text ?? (cell ? formatDuration(cell.minutes) : "");
        const failed = !!draft?.bad && !cell?.readOnly;
        if (failed) unread.set(key, { r, d });
        const names = [`${id}r${r}`, row.description && `${id}s${r}`, `${id}d${d}`].filter(Boolean).join(" ");
        const markId = cell?.mark ? `${id}m${r}-${d}` : undefined;
        const noteId = cell?.note ? `${id}n${r}-${d}` : undefined;
        const hasSign = !!(cell?.mark || cell?.note);
        return (
          <TableCell key={day.date} align="center" className={cn("px-0.5 py-1 align-top", day.off && "bg-surface", phoneHidden(day.date))}>
            <div className="group relative flex items-center gap-1 @xs:gap-2">
              <div className="relative min-w-0 flex-1">
                {cell?.readOnly ? (
                  <span
                    className={cn(
                      "flex h-(--p-control-h) w-full items-center justify-center rounded-field border pt-1.5 text-base text-fg-2 tabular-nums",
                      cell.invalid ? "border-danger" : "border-transparent",
                    )}
                  >
                    {!draft && !cell.minutes ? <Sum of={[]} /> : text || <span aria-hidden>–</span>}
                    {cell.invalid && <span className="sr-only">, {s.invalidValue}</span>}
                  </span>
                ) : (
                  <CellField
                    data-cell={`${r}-${d}`}
                    dir="ltr"
                    inputMode="decimal"
                    autoComplete="off"
                    // Not `disabled`: the field keeps the focus, so the text that was typed is read when the focus leaves.
                    readOnly={disabled}
                    aria-disabled={disabled || undefined}
                    value={text}
                    aria-labelledby={names}
                    aria-describedby={[markId, noteId, failed && `${id}e${r}-${d}`].filter(Boolean).join(" ") || undefined}
                    aria-invalid={failed || cell?.invalid || undefined}
                    aria-keyshortcuts={onOpen || hasSign ? "Alt+Enter" : undefined}
                    // A form around the grid does not submit while a text cannot be read.
                    ref={(el) => el?.setCustomValidity(failed ? errorText : "")}
                    onInvalid={(e) => onInvalid(e, day.date)}
                    onFocus={(e) => {
                      focused.current = key;
                      e.target.select();
                    }}
                    onChange={(e) => setDraft(key, { text: e.target.value, base: cell?.minutes })}
                    onBlur={() => {
                      focused.current = undefined;
                      setTip(undefined);
                      commit(r, d);
                    }}
                    onGone={() => {
                      if (focused.current === key) focused.current = undefined;
                      commit(r, d);
                    }}
                    onKeyDown={(e) => onKeyDown(e, r, d)}
                    className={cn(
                      "px-0.5 pt-1.5 text-center tabular-nums focus-visible:outline-offset-1 aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
                      !text && "border-line bg-transparent",
                      // In the tint of a day off, a field has the colour of the page.
                      day.off && "bg-bg",
                    )}
                  />
                )}
                {cell?.invalid && <CircleAlert aria-hidden data-invalid className="pointer-events-none absolute inset-x-0 top-1.5 mx-auto size-3 text-danger" />}
                {hasSign && <Signs mark={cell!.mark} note={cell!.note} tabbable={!!cell!.readOnly} open={tip === key} onOpenChange={(open) => setTip((t) => (open ? key : t === key ? undefined : t))} />}
                {!cell?.readOnly && markId && (
                  <span id={markId} className="sr-only">
                    {cell!.mark!.label}
                  </span>
                )}
                {!cell?.readOnly && noteId && (
                  <span id={noteId} className="sr-only">
                    {s.cellNote}: {cell!.note}
                  </span>
                )}
              </div>
              {onOpen && (
                <button
                  type="button"
                  data-open
                  disabled={disabled}
                  // From a field: Alt+Enter. A cell without a field keeps the button in the Tab order.
                  tabIndex={cell?.readOnly ? 0 : -1}
                  aria-labelledby={`${id}o ${names}`}
                  onClick={() => onOpen(row.id, day.date)}
                  // Without a field there is nothing to focus on a touch screen: the button stays in view there.
                  className={cn(ICON_BUTTON, DETAILS, cell?.readOnly && "sm:pointer-coarse:pointer-events-auto sm:pointer-coarse:opacity-100")}
                >
                  <PencilLine aria-hidden className="size-3.5" />
                </button>
              )}
            </div>
          </TableCell>
        );
      })}
      <TableCell data-row-total align="end" className={cn(WEEK_CELL, "py-1 align-top")}>
        <div className={cn(MIDDLE, "font-medium")}>
          <span>
            <Sum of={days.map((_, d) => cellAt(r, d)?.minutes)} />
          </span>
        </div>
      </TableCell>
    </TableRow>
  ));

  return (
    <div ref={root} className={cn("flex min-w-0 flex-col gap-3", className)}>
      <SegmentedControl
        aria-label={s.weekDays}
        value={shown}
        onValueChange={setPicked}
        options={days.map((day) => ({
          value: day.date,
          label: (
            <span className="relative grid w-full pb-1">
              {day.label}
              {day.today && (
                <>
                  <span aria-hidden className="absolute inset-x-0 bottom-0 mx-auto h-0.5 w-4 rounded-pill bg-current" />
                  <span className="sr-only">, {s.today}</span>
                </>
              )}
              {[...unread.values()].some(({ d }) => days[d] === day) && (
                <>
                  <span aria-hidden data-unread className="absolute end-0.5 top-0 size-1.5 rounded-dot bg-danger" />
                  <span className="sr-only">, {s.invalidValue}</span>
                </>
              )}
            </span>
          ),
        }))}
        className="flex w-full gap-0 p-0.5 sm:hidden [&>button]:min-w-0 [&>button]:flex-1 [&>button]:px-0 [&>button]:text-xs"
      />
      {/* Fixed columns: a long label or a locked day does not move the grid. In a narrow box the table scrolls. */}
      <Table caption={caption} className="@container [&>table]:table-fixed [&>table]:sm:min-w-lg">
        <TableHeader>
          <TableRow>
            {/* On a phone the two side columns are narrower in a narrow box, so that the field keeps room for "24:00". */}
            <td className="w-20 max-sm:@xs:w-[7.5rem] sm:w-28 sm:@3xl:w-44" />
            {days.map((day, d) => (
              <TableHead
                key={day.date}
                data-day={day.date}
                align="center"
                wrap
                aria-current={day.today ? "date" : undefined}
                className={cn("px-0.5 max-sm:py-0", day.off && "bg-surface", day.today && "font-semibold text-fg sm:border-b-2 sm:border-fg", phoneHidden(day.date))}
              >
                {/* On a phone the day switch shows the day. */}
                <span className="max-sm:sr-only">
                  <span id={`${id}d${d}`}>{day.label}</span>
                  {day.today && <span className="sr-only">, {s.today}</span>}
                  {day.off && <span className="sr-only">, {s.dayOff}</span>}
                </span>
              </TableHead>
            ))}
            <TableHead align="end" className={cn(WEEK_CELL, "w-14 max-sm:@xs:w-20 sm:w-16 sm:@3xl:w-20")}>
              {s.week}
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
            <TableHead scope="row" className={cn(ROW_HEAD, "font-semibold")}>
              {s.total}
            </TableHead>
            {days.map((day, d) => (
              <TableCell key={day.date} data-day-total align="center" className={cn("px-0.5 tabular-nums", day.off && "bg-surface", phoneHidden(day.date))}>
                <Sum of={rows.map((_, r) => cellAt(r, d)?.minutes)} />
              </TableCell>
            ))}
            <TableCell data-week-total align="end" className={cn(WEEK_CELL, "font-semibold")}>
              <Sum of={rows.flatMap((_, r) => days.map((_, d) => cellAt(r, d)?.minutes))} />
            </TableCell>
          </tr>
        </tfoot>
      </Table>
      <span id={`${id}o`} hidden>
        {s.cellDetails}
      </span>
      <div role="alert" className={unread.size ? "grid gap-1 text-sm text-danger" : "sr-only"}>
        {[...unread].map(([key, { r, d }]) => (
          // A day label of two lines reads as one here.
          <p key={key} id={`${id}e${r}-${d}`} className="**:inline">
            {rows[r]!.label}
            {rows[r]!.description && (
              <>
                {s.listSeparator}
                {rows[r]!.description}
              </>
            )}
            {s.listSeparator}
            {days[d]!.label}: {errorText}
          </p>
        ))}
      </div>
      {addRow && <div className="self-start">{addRow}</div>}
    </div>
  );
}
