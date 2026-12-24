"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, Ellipsis } from "lucide-react";
import { buttonClass } from "./button-class";
import { DropdownMenu, type MenuItem } from "./menus";
import { cn } from "../lib/cn";
import { useStrings } from "../provider";

type Status = "done" | "current" | "next" | "running" | "failed" | "warning" | "skipped" | "waiting";

export type TimelineItem = {
  id: string;
  /** Items that follow each other with the same `group.id` stand under one heading with this label (a day, a phase). */
  group?: { id: string; label: ReactNode };
  time?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  status?: Status;
  /** Shown at the end of the title row, for example how long a step took. */
  duration?: ReactNode;
  /** Opens with a button below the title. */
  detail?: ReactNode;
  /** Start state of the detail. When not given, a failed step starts open. */
  open?: boolean;
  /** A menu at the end of the title row, behind a "More actions" button. An empty list shows no button. */
  actions?: MenuItem[];
};

const DOT = {
  done: "bg-primary",
  current: "bg-primary ring-4 ring-line-strong",
  next: "border border-line-strong",
  waiting: "border border-line-strong",
  running: "bg-primary motion-safe:animate-pulse",
  failed: "bg-danger",
  warning: "bg-warning",
  skipped: "border border-dashed border-line-strong",
  none: "bg-fg-3",
} as const;

// "current" and "next" have no status word, as in 0.22.0.
const WORD = {
  done: "stepDone",
  running: "stepRunning",
  failed: "stepFailed",
  warning: "stepWarning",
  skipped: "stepSkipped",
  waiting: "stepWaiting",
} as const;

// Words shown beside the title, so color is not the only sign. Tone classes only.
const SHOWN = { failed: "text-danger", warning: "text-warning", running: "text-fg-2", skipped: "text-fg-3" } as const;

const reached = (item?: TimelineItem) => !!item?.status && ["done", "current", "running", "failed", "warning"].includes(item.status);

type ListProps = { items: TimelineItem[]; onSelect?: (id: string) => void };

/** Steps or events in order (an order's progress, a job's steps). Vertical, with the line on the start side. */
export function Timeline({ items, onSelect, className }: ListProps & { className?: string }) {
  if (!items.some((item) => item.group)) return <Steps items={items} onSelect={onSelect} className={className} />;
  const runs: TimelineItem[][] = [];
  for (const item of items) {
    const run = runs.at(-1);
    if (run && run[0]!.group?.id === item.group?.id) run.push(item);
    else runs.push([item]);
  }
  // A key that stays when items join a run: its group and which run of that group it is.
  const seen = new Map<string | undefined, number>();
  return (
    <div className={cn("grid gap-10", className)}>
      {runs.map((run) => {
        const group = run[0]!.group;
        const n = seen.get(group?.id) ?? 0;
        seen.set(group?.id, n + 1);
        return <Run key={`${group?.id ?? ""}#${n}`} items={run} onSelect={onSelect} />;
      })}
    </div>
  );
}

/** One group: its heading and its own list, so the line does not cross a heading. */
function Run({ items, onSelect }: ListProps) {
  const id = useId();
  const group = items[0]!.group;
  return (
    <div className="grid gap-3">
      {group && (
        <h3 id={id} className="text-sm font-semibold text-fg">
          {group.label}
        </h3>
      )}
      <Steps items={items} onSelect={onSelect} labelledBy={group ? id : undefined} />
    </div>
  );
}

function Steps({ items, onSelect, labelledBy, className }: ListProps & { labelledBy?: string; className?: string }) {
  return (
    <ol aria-labelledby={labelledBy} className={cn("grid", className)}>
      {items.map((item, i) => (
        <Step key={item.id} item={item} last={i === items.length - 1} next={items[i + 1]} onSelect={onSelect} />
      ))}
    </ol>
  );
}

function Step({ item, next, last, onSelect }: { item: TimelineItem; next?: TimelineItem; last: boolean; onSelect?: (id: string) => void }) {
  const s = useStrings();
  const id = useId();
  const start = item.open ?? item.status === "failed";
  const [open, setOpen] = useState(start);
  // A change of status or open resets the toggle to the new start state; a click holds until then.
  const [seen, setSeen] = useState(`${item.status}|${item.open}`);
  if (seen !== `${item.status}|${item.open}`) {
    setSeen(`${item.status}|${item.open}`);
    setOpen(start);
  }
  const hasDetail = item.detail != null && item.detail !== false && item.detail !== "";
  const status = item.status;
  const word = status && status in WORD ? s[WORD[status as keyof typeof WORD]] : undefined;
  const hasActions = !!item.actions && item.actions.length > 0;
  const shownWord = !!word && status! in SHOWN;
  // The title gets an id only for the actions button name, so a step without actions renders as in 0.26.4.
  const titleId = hasActions ? `${id}t` : undefined;
  const titleClass = cn("text-sm font-medium", status === "next" || status === "waiting" || status === "skipped" ? "text-fg-3" : "text-fg");
  return (
    <li data-status={status} aria-current={status === "current" ? "step" : undefined} className="grid grid-cols-[0.75rem_1fr] gap-x-4">
      <span aria-hidden="true" className="flex flex-col items-center">
        <span className={cn("mt-1.5 size-3 shrink-0 rounded-dot", DOT[status ?? "none"])} />
        {!last && <span className={cn("my-1.5 w-px flex-1", reached(next) ? "bg-primary" : "bg-line-strong")} />}
      </span>
      <div className={cn("grid gap-0.5", !last && "pb-8")}>
        {item.time != null && <span className="text-xs text-fg-3 tabular-nums">{item.time}</span>}
        <div className="flex items-baseline justify-between gap-4">
          {onSelect ? (
            <button type="button" id={titleId} onClick={() => onSelect(item.id)} className={cn(titleClass, "min-h-6 text-start hover:underline")}>
              {item.title}
            </button>
          ) : (
            <span id={titleId} className={titleClass}>
              {item.title}
            </span>
          )}
          {shownWord && (
            <span aria-hidden="true" className={cn("ms-auto shrink-0 text-xs", SHOWN[status as keyof typeof SHOWN])}>
              {word}
            </span>
          )}
          {item.duration != null && (
            // With actions, the duration goes to the end next to the button (the shown word has the end margin when it shows).
            <span className={cn("shrink-0 text-xs text-fg-3 tabular-nums", hasActions && !shownWord && "ms-auto")}>{item.duration}</span>
          )}
          {hasActions && (
            <DropdownMenu
              align="end"
              items={item.actions!}
              trigger={
                <button type="button" aria-labelledby={`${id}a ${id}t`} className={cn(buttonClass("ghost", "sm", true), "-my-1.5 self-center")}>
                  <span id={`${id}a`} className="sr-only">
                    {s.moreActions}
                  </span>
                  <Ellipsis aria-hidden />
                </button>
              }
            />
          )}
        </div>
        {word && <span className="sr-only">{word}</span>}
        {item.description && <span className="text-sm text-fg-2">{item.description}</span>}
        {hasDetail && (
          <>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={open ? id : undefined}
              onClick={() => setOpen(!open)}
              className="inline-flex min-h-6 items-center gap-1 justify-self-start text-xs text-control-fg hover:text-fg"
            >
              <ChevronDown aria-hidden className={cn("size-3.5 transition-transform motion-reduce:transition-none", open && "rotate-180")} />
              {open ? s.hideDetails : s.showDetails}
            </button>
            {open && (
              <div id={id} className="text-sm text-fg-2">
                {item.detail}
              </div>
            )}
          </>
        )}
      </div>
    </li>
  );
}
