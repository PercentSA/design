"use client";

import { useId, useState, type HTMLAttributes, type ReactNode } from "react";
import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import { Progress as RadixProgress } from "radix-ui";
import { cn } from "../lib/cn";
import { useBrand, useLinkComponent, useStrings, useText } from "../provider";
import { Button } from "./actions";
import { Mark } from "./brand";
import { buttonClass } from "./button-class";
import type { Crumb } from "./navigation";

const ALERT = {
  info: { icon: Info, color: "text-fg-2", border: "border-line" },
  success: { icon: CircleCheck, color: "text-success", border: "border-line" },
  warning: { icon: TriangleAlert, color: "text-warning", border: "border-warning/40" },
  danger: { icon: CircleAlert, color: "text-danger", border: "border-danger/40" },
} as const;

/**
 * A message in the page. Errors and warnings are announced at once; info and success when the reader is free.
 * `collapsible`: below 768 px only the icon, the title and a Show button show; the text and the action open on press.
 * It folds with CSS only, so the server and the browser give the same markup. With no text and no action it has no button.
 */
export function Alert({
  tone = "info",
  title,
  children,
  action,
  collapsible,
  icon,
  className,
}: {
  tone?: keyof typeof ALERT;
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  collapsible?: boolean;
  /** Replaces the icon of the tone, as given (no size or colour is added). `null`: no icon. */
  icon?: ReactNode;
  className?: string;
}) {
  const s = useStrings();
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  const t = ALERT[tone];
  const fold = !!collapsible && !!(children || action);
  const hidden = fold && !open && "max-md:hidden";
  const mark = icon === undefined ? <t.icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", t.color)} /> : icon;
  return (
    <div
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn("rounded-field border bg-surface p-4 text-sm", fold ? "grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 md:flex md:flex-wrap md:gap-3" : "flex flex-wrap items-start gap-3", t.border, className)}
    >
      {mark}
      {/* On a phone the text column dissolves: the title row holds the icon, the title and the button; the opened body and the action take the full width below it. */}
      <div className={cn("min-w-[min(12rem,calc(100%-1.75rem))] flex-1", fold ? "max-md:contents md:grid md:gap-1" : "grid gap-1")}>
        {/* Without an icon the title also takes the icon's column of the folded grid. */}
        <p className={cn("font-medium text-fg", fold && !mark && "max-md:col-span-2")}>{title}</p>
        {children && (
          <div id={bodyId} className={cn("text-fg-2", fold && "max-md:col-span-3", hidden)}>
            {children}
          </div>
        )}
      </div>
      {fold && (
        <Button variant="ghost" size="sm" className="-my-1.5 md:hidden max-md:col-start-3 max-md:row-start-1" aria-expanded={open} aria-controls={open ? bodyId : undefined} onClick={() => setOpen(!open)}>
          {open ? s.hide : s.show}
        </Button>
      )}
      {action && (
        <div id={children ? undefined : bodyId} className={cn("max-w-full shrink-0", fold && "max-md:col-span-3", hidden)}>
          {action}
        </div>
      )}
    </div>
  );
}

const BADGE = {
  solid: "bg-primary text-primary-fg",
  subtle: "bg-surface-2 text-fg-2",
  outline: "border border-line-strong text-fg-2",
} as const;

// A number, also with a sign or a plus ("99+"), keeps its order in Arabic.
const NUMERIC = /^[+-]?\d+\+?$/;

export const Badge = ({
  variant = "subtle",
  wrap,
  className,
  children,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & {
  variant?: keyof typeof BADGE;
  /** A long text goes to more lines and the badge grows. Default: one line (in tables). */
  wrap?: boolean;
}) => {
  const parts = [children].flat();
  const numeric = parts.every((p) => typeof p === "string" || typeof p === "number") && NUMERIC.test(parts.join(""));
  return (
    <span className={cn("inline-flex h-6 items-center gap-1.5 rounded-badge px-2.5 text-xs font-label whitespace-nowrap", wrap && "h-auto min-h-6 max-w-full rounded-[min(var(--p-radius-badge,999px),0.75rem)] py-0.5 whitespace-normal", BADGE[variant], className)} {...rest}>
      {/* On an inner element: the logical classes of the badge itself (an end position) follow the page. */}
      {numeric ? <span dir="ltr">{children}</span> : children}
    </span>
  );
};

/** A label that can be removed (filters, chosen items). */
// The remove button's focus ring has no offset: with the usual one it reaches past the gap and covers a short label.
export function Tag({ children, onRemove, className }: { children: string; onRemove?: () => void; className?: string }) {
  const s = useStrings();
  return (
    <span className={cn("inline-flex min-h-8 max-w-full items-center gap-1 rounded-[min(var(--p-radius-badge,999px),1rem)] border border-line-strong py-0.5 ps-3 text-sm text-fg-2", onRemove ? "pe-1" : "pe-3", className)}>
      <span className="min-w-0 wrap-anywhere">{children}</span>
      {onRemove && (
        <button type="button" onClick={onRemove} aria-label={s.remove(children)} className="p-touch ms-1 grid size-6 shrink-0 place-items-center rounded-badge text-fg-3 hover:bg-surface-2 hover:text-fg focus-visible:outline-offset-0">
          <X aria-hidden className="size-3.5" />
        </button>
      )}
    </span>
  );
}

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

// neutral is a ring and info a grey fill: the two differ by shape, not only by shade.
const STATUS_DOT: Record<StatusTone, string> = {
  neutral: "border border-fg-3",
  info: "bg-fg-2",
  success: "bg-live",
  warning: "bg-warning",
  danger: "bg-danger",
};

/** A status in a badge (Paid, Draft). The colour is on the dot only; the text says the status. */
export function StatusBadge({ tone = "neutral", wrap, children, className }: { tone?: StatusTone; /** As on `Badge`. */ wrap?: boolean; children: ReactNode; className?: string }) {
  return (
    <Badge variant="subtle" wrap={wrap} className={className}>
      <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-dot", STATUS_DOT[tone])} />
      {children}
    </Badge>
  );
}

const DOT = { live: "bg-live", idle: "bg-fg-3", warning: "bg-warning", danger: "bg-danger" } as const;

export type StatusDotStatus = keyof typeof DOT;

const hasText = (c: ReactNode) => !(c == null || typeof c === "boolean" || c === "" || (Array.isArray(c) && c.length === 0));

/** Small coloured dot: the only place green is allowed. Give it text; colour alone says nothing. */
export function StatusDot({ status, still, children, className }: { status: StatusDotStatus; /** The live dot does not move. */ still?: boolean; children?: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-sm text-fg-2", className)}>
      <span aria-hidden="true" className="relative flex size-2">
        {status === "live" && !still && <span className="absolute inset-0 animate-ping rounded-dot bg-live opacity-60 motion-reduce:animate-none" />}
        <span className={cn("relative size-2 rounded-dot", DOT[status])} />
      </span>
      {hasText(children) && <span>{children}</span>}
    </span>
  );
}

type ProgressProps = { value: number; max?: number; "aria-label"?: string; className?: string };

export function Progress({ value, max = 100, className, ...aria }: ProgressProps) {
  return (
    <RadixProgress.Root value={value} max={max} className={cn("relative h-1.5 w-full overflow-hidden rounded-pill bg-line-strong forced-colors:border", className)} {...aria}>
      {/* Width, not translate: it fills from the start side in both directions. */}
      <RadixProgress.Indicator className="h-full rounded-pill bg-primary transition-[width] duration-(--p-duration-slow) forced-colors:bg-[Highlight]" style={{ width: `${(value / max) * 100}%` }} />
    </RadixProgress.Root>
  );
}

export function ProgressRing({ value, max = 100, size = 48, showValue, className, ...aria }: ProgressProps & { size?: number; showValue?: boolean }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  const pct = Math.round((value / max) * 100);
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={cn("relative inline-grid place-items-center", className)}
      style={{ width: size, height: size }}
      {...aria}
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="24" cy="24" r={r} fill="none" strokeWidth="4" className="stroke-line-strong forced-colors:stroke-[GrayText]" />
        <circle
          cx="24"
          cy="24"
          r={r}
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / max)}
          className="stroke-primary transition-[stroke-dashoffset] duration-(--p-duration-slow) forced-colors:stroke-[CanvasText]"
        />
      </svg>
      {showValue && (
        <span dir="ltr" className="text-xs font-medium tabular-nums">
          {pct}%
        </span>
      )}
    </span>
  );
}

/** A grey block where content is loading. Hidden from screen readers; announce loading elsewhere. */
export const Skeleton = ({ className }: { className?: string }) => (
  <div aria-hidden="true" className={cn("animate-pulse rounded-field bg-surface-2 motion-reduce:animate-none", className)} />
);

/** Nothing to show yet, with the next action. `tone="error"`: a load error, announced at once; `onRetry` adds a "Try again" button.
    `variant="plain"`: no frame, for an empty state inside a table, a card or a sheet. */
export function EmptyState({
  title,
  description,
  action,
  icon,
  tone = "neutral",
  variant = "framed",
  onRetry,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
  tone?: "neutral" | "error";
  /** `plain`: no dashed frame. Default `framed`. */
  variant?: "framed" | "plain";
  onRetry?: () => void;
  className?: string;
}) {
  const logo = useBrand()?.mark;
  const s = useStrings();
  const t = useText();
  const error = tone === "error";
  return (
    <div role={error ? "alert" : undefined} className={cn("flex flex-col items-center gap-3", variant === "framed" && "rounded-card border border-dashed border-line", "px-6 py-14 text-center", className)}>
      {/* A brand's mark keeps its own size and colour; an `icon`, the error icon and Percent's mark take the box's. */}
      <div
        className={cn(
          "mb-2",
          icon != null || error || !logo ? "text-fg-3 [&_:where(svg:not([data-riyal]))]:size-6" : "[&_svg:not([width],[height],[style],[class*='w-'],[class*='h-'],[class*='size-'])]:size-6",
          error && "text-danger",
        )}
      >{icon ?? (error ? <CircleAlert aria-hidden /> : (logo ?? <Mark className="h-6" />))}</div>
      <p className="heading text-lg">{title}</p>
      {description && <p className="max-w-sm text-sm text-fg-2">{description}</p>}
      {(action || onRetry) && (
        <div className="mt-3 flex flex-wrap justify-center gap-2">
          {onRetry && (
            <Button variant="secondary" onClick={onRetry}>
              {t(s.retry)}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}

/** A page or record that does not exist. `back` links to its list (each record page links to its list). */
export function NotFound({ title, description, back, className }: { title?: ReactNode; description?: ReactNode; back?: Crumb; className?: string }) {
  const s = useStrings();
  const t = useText();
  const L = useLinkComponent();
  return (
    <EmptyState
      title={title ?? t(s.notFoundTitle)}
      description={description ?? t(s.notFoundBody)}
      action={
        back?.href ? (
          <L href={back.href} className={buttonClass("secondary")}>
            {back.label}
          </L>
        ) : undefined
      }
      className={className}
    />
  );
}

/** A page the user may not open. `permission` names the permission to ask for. */
export function Forbidden({ permission, title, description, className }: { permission?: string; title?: ReactNode; description?: ReactNode; className?: string }) {
  const s = useStrings();
  const t = useText();
  return (
    <EmptyState
      title={title ?? t(s.forbiddenTitle)}
      description={
        <>
          {description ?? t(s.forbiddenBody)}
          {permission && <span className="mt-1 block">{t(s.neededPermission(permission))}</span>}
        </>
      }
      className={className}
    />
  );
}
