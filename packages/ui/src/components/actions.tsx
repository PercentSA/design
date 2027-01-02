"use client";

import { useEffect, useId, useRef, useState, type ComponentProps, type FocusEvent, type HTMLAttributes, type ReactNode } from "react";
import { ArrowUp, Check, Copy } from "lucide-react";
import { Slot, Tooltip as RadixTooltip, Toggle as RadixToggle, ToggleGroup as RadixToggleGroup } from "radix-ui";
import { cn } from "../lib/cn";
import { useSlidingIndicator } from "../lib/sliding-indicator";
import { useLang, useStrings, useText, usePortalContainer } from "../provider";
import { Badge } from "./badge";
import { Spinner } from "./spinner";
import { blockedProps, buttonClass } from "./button-class";
import { TOOLTIP } from "./overlay-classes";
import { Tooltip } from "./tooltip";
import type { ButtonVariant, ButtonSize } from "./button-class";

type ButtonProps = Omit<ComponentProps<"button">, "aria-label"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Disables the button and shows the spinner; the label keeps the width. */
  loading?: boolean;
  /** Renders the child element (a link) with button styles. */
  asChild?: boolean;
  /** Why the button does nothing now. The button stays visible and focusable and refuses the press; the reason shows on hover, focus and tap. Ignored with `asChild`. */
  blocked?: ReactNode;
  /** A long label goes to more lines and the button grows from the height of its size. Default: one line (buttons in tables). */
  wrap?: boolean;
} & (
    | { iconOnly?: false; "aria-label"?: string; count?: never }
    | {
        iconOnly: true;
        "aria-label": string;
        /** A number on the icon, for example new notifications. The `aria-label` must say it: the badge is not read. */
        count?: number | string;
      }
  );

export function Button({ variant, size, loading, asChild, blocked, wrap, iconOnly, count, className, children, disabled, type = "button", ...rest }: ButtonProps) {
  const container = usePortalContainer();
  const s = useStrings();
  const reasonId = useId();
  const [tip, setTip] = useState(false);
  // A freed button forgets the open reason, so that it does not open by itself at the next block.
  if (tip && !blocked) setTip(false);
  // From the middle of the icon to the top end corner, so the icon stays readable with large text.
  const badge = iconOnly && count !== undefined && (
    <Badge variant="solid" aria-hidden="true" className="pointer-events-none absolute start-1/2 bottom-1/2 h-4 min-w-4 justify-center px-1 text-[0.625rem]">
      {count}
    </Badge>
  );
  if (asChild)
    return (
      <Slot.Root className={cn(buttonClass(variant, size, iconOnly, wrap), className)} {...rest}>
        <Slot.Slottable>{children}</Slot.Slottable>
        {badge}
      </Slot.Root>
    );
  const off = blocked ? blockedProps(reasonId, () => setTip(true)) : undefined;
  const busy = loading && !off;
  // One <button> in every state, so it keeps the focus when `blocked`, `loading` or `disabled` change.
  return (
    <button
      type={type}
      disabled={off ? undefined : disabled}
      // Loading: aria-disabled, not disabled, so the button keeps focus and its name; clicks do nothing.
      aria-disabled={busy || undefined}
      aria-busy={busy || undefined}
      className={cn(buttonClass(variant, size, iconOnly, wrap), busy && "cursor-progress", off?.className, className)}
      {...rest}
      {...(off && {
        "aria-disabled": true,
        "aria-describedby": [rest["aria-describedby"], reasonId].filter(Boolean).join(" "),
        onFocus: (e: FocusEvent<HTMLButtonElement>) => {
          rest.onFocus?.(e);
          setTip(true);
        },
        onBlur: (e: FocusEvent<HTMLButtonElement>) => {
          rest.onBlur?.(e);
          setTip(false);
        },
      })}
      onClick={off ? off.onClick : busy ? (e) => e.preventDefault() : rest.onClick}
    >
      {busy ? (
        <>
          <span className="inline-flex items-center gap-2 opacity-0">{children}</span>
          <span className="absolute inset-0 grid place-items-center">
            <Spinner decorative />
          </span>
          <span className="sr-only">{s.loading}</span>
        </>
      ) : (
        children
      )}
      {badge}
      {off && (
        <>
          {/* hidden, not sr-only: aria-describedby reads it, and it stays out of the button's name. */}
          <span id={reasonId} hidden>{blocked}</span>
          {/* The tooltip's trigger lies over the button instead of around it: a wrapper would make React replace the button. */}
          <RadixTooltip.Provider delayDuration={300}>
            <RadixTooltip.Root open={tip} onOpenChange={setTip}>
              <RadixTooltip.Trigger asChild>
                <span aria-hidden="true" className="absolute inset-0" />
              </RadixTooltip.Trigger>
              <RadixTooltip.Portal container={container}>
                <RadixTooltip.Content side="top" sideOffset={6} className={TOOLTIP}>
                  {blocked}
                </RadixTooltip.Content>
              </RadixTooltip.Portal>
            </RadixTooltip.Root>
          </RadixTooltip.Provider>
        </>
      )}
    </button>
  );
}

export const ButtonGroup = ({ className, ...rest }: HTMLAttributes<HTMLDivElement>) => (
  <div role="group" className={cn("inline-flex flex-wrap items-center gap-2", className)} {...rest} />
);

const TOGGLE_ITEM =
  // A minimum height, not a fixed one: a label that wraps to two lines keeps space above and below it.
  "inline-flex min-h-(--p-control-h-xs) min-w-(--p-control-h-xs) items-center justify-center gap-2 px-3 py-1 text-center text-button-md leading-tight font-medium text-fg-2 transition-colors hover:text-fg data-[state=on]:bg-surface-2 data-[state=on]:text-fg disabled:opacity-50 [&_:where(svg:not([data-riyal]))]:size-4 forced-colors:data-[state=on]:bg-[Highlight] forced-colors:data-[state=on]:text-[HighlightText] forced-colors:data-[state=on]:outline-[CanvasText] forced-colors:data-[state=on]:forced-color-adjust-none";

// A brand's radius-control, never rounder than a pill of one row; unset (999px) keeps the pill of one row, also with a small radius-pill.
const TOGGLE_RADIUS = "rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-xs)/2))]";
// In a group the inner corner fits the outer one: the group's radius minus its padding and border.
const ITEM_RADIUS = "rounded-[clamp(0px,calc(var(--p-radius-control,999px)-0.25rem-1px),calc(var(--p-control-h-xs)/2))]";

export const Toggle = ({ className, ...rest }: ComponentProps<typeof RadixToggle.Root>) => (
  <RadixToggle.Root className={cn(TOGGLE_ITEM, TOGGLE_RADIUS, className)} {...rest} />
);

type Option = { value: string; label: React.ReactNode; disabled?: boolean };
type GroupBase = { options: Option[]; className?: string; "aria-label"?: string; disabled?: boolean };

// The radius of a pill for one row (half the item height, the padding and the border), so a group that wraps stays a rounded box, not an ellipse.
const GROUP = "inline-flex items-center gap-1 rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-xs)/2+0.25rem+1px))] border border-line bg-surface p-1";

/** One choice out of a few, always one chosen (billing period, view mode). */
export function SegmentedControl({
  options,
  value,
  defaultValue,
  onValueChange,
  className,
  wrap,
  activation = "automatic",
  ...rest
}: Omit<GroupBase, "options"> & {
  /** With `icon` the segment shows only the icon; `label` is then its accessible name and its tooltip. */
  options: (Option & { icon?: ReactNode })[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The options go to more rows when the row is too narrow (a filter with many options on a phone). Default: one row. */
  wrap?: boolean;
  /** `manual`: the arrow keys only move the focus; Space or Enter chooses. For a choice that saves at once. Default: the choice follows the focus. */
  activation?: "automatic" | "manual";
}) {
  // Radix clears the choice when the chosen item is clicked; a segmented control keeps one chosen,
  // so the component holds the value itself when the app does not.
  const [inner, setInner] = useState(defaultValue);
  // After the first measure one pill slides between the options; before it, the chosen option draws its own.
  const [ref, pill] = useSlidingIndicator<HTMLDivElement>("data-state", "on");
  const rtl = useLang() === "ar";
  const current = value ?? inner ?? "";
  const choose = (v: string) => {
    setInner(v);
    onValueChange?.(v);
  };
  // A radio group selects with the arrow keys: Radix moves the focus; the choice follows it. Left and right mirror in RTL.
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (activation === "manual" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const step = { ArrowRight: rtl ? -1 : 1, ArrowDown: 1, ArrowLeft: rtl ? 1 : -1, ArrowUp: -1 }[e.key];
    const from = (e.target as HTMLElement).closest<HTMLElement>('[role="radio"]');
    if (!step || !from) return;
    const items = options.filter((o) => !o.disabled);
    const at = items.findIndex((o) => o.value === from.dataset.value);
    const next = items[(at + step + items.length) % items.length];
    if (at >= 0 && next) choose(next.value);
  };
  return (
    <RadixToggleGroup.Root
      ref={ref}
      onKeyDown={onKeyDown}
      type="single"
      value={current}
      onValueChange={(v) => {
        if (v) choose(v);
      }}
      className={cn(GROUP, "relative isolate", wrap && "flex-wrap", className)}
      {...rest}
    >
      {pill && <span {...pill} className={cn(pill.className, ITEM_RADIUS, "bg-primary")} />}
      {options.map((o) => {
        const item = (
          <RadixToggleGroup.Item
            key={o.value}
            value={o.value}
            data-value={o.value}
            // The tooltip of an icon writes its own data-state on the segment; this one must win.
            data-state={o.value === current ? "on" : "off"}
            disabled={o.disabled}
            // The label colour changes with the pill's time and easing: the chosen label does not turn primary-fg before the pill is under it.
            className={cn(
              TOGGLE_ITEM,
              ITEM_RADIUS,
              "duration-(--p-duration-base) ease-(--p-ease-out) data-[state=on]:text-primary-fg",
              pill ? "data-[state=on]:bg-transparent" : "data-[state=on]:bg-primary",
            )}
          >
            {o.icon ? (
              <>
                {o.icon}
                <span className="sr-only">{o.label}</span>
              </>
            ) : (
              o.label
            )}
          </RadixToggleGroup.Item>
        );
        return o.icon ? (
          <Tooltip key={o.value} content={o.label}>
            {item}
          </Tooltip>
        ) : (
          item
        );
      })}
    </RadixToggleGroup.Root>
  );
}

/** Several on/off choices side by side (days of the week, text styles). */
export function ToggleGroup({
  options,
  className,
  ...rest
}: GroupBase & { value?: string[]; defaultValue?: string[]; onValueChange?: (value: string[]) => void }) {
  return (
    <RadixToggleGroup.Root type="multiple" className={cn(GROUP, "flex-wrap", className)} {...rest}>
      {options.map((o) => (
        <RadixToggleGroup.Item key={o.value} value={o.value} disabled={o.disabled} className={cn(TOGGLE_ITEM, ITEM_RADIUS)}>
          {o.label}
        </RadixToggleGroup.Item>
      ))}
    </RadixToggleGroup.Root>
  );
}

/** Copies `value`; shows "Copied" for 2 s and announces it. `label` replaces "Copy" as the visible text, or as the name of an icon-only button ("Copy host"). `icons` replaces the two icons. */
export function CopyButton({
  value,
  iconOnly,
  label: copyLabel,
  icons,
  className,
}: {
  value: string;
  iconOnly?: boolean;
  label?: string;
  icons?: { copy: ReactNode; copied: ReactNode };
  className?: string;
}) {
  const s = useStrings();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      return; // no clipboard on http pages or without permission: keep "Copy"
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2000);
  };
  const label = copied ? s.copied : (copyLabel ?? s.copy);
  const { copy: copyIcon, copied: copiedIcon } = icons ?? { copy: <Copy aria-hidden />, copied: <Check aria-hidden /> };
  const icon = copied ? copiedIcon : copyIcon;
  return (
    <>
      {iconOnly ? (
        <Button variant="ghost" size="sm" iconOnly aria-label={label} onClick={copy} className={className}>
          {icon}
        </Button>
      ) : (
        <Button variant="ghost" size="sm" onClick={copy} className={className}>
          {icon}
          {label}
        </Button>
      )}
      <span role="status" className="sr-only">
        {copied ? s.copied : ""}
      </span>
    </>
  );
}

/** A plain link to #top: the browser scrolls to the top without JavaScript. */
export function BackToTop({ className }: { className?: string }) {
  return (
    <a href="#top" className={cn(buttonClass("secondary", "sm"), className)}>
      <ArrowUp aria-hidden />
      {useText()(useStrings().backToTop)}
    </a>
  );
}
