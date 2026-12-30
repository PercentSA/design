"use client";

import { useState, type ComponentProps, type ReactNode, type CSSProperties } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Select as RadixSelect, Slider as RadixSlider } from "radix-ui";
import { cn } from "../lib/cn";
import { useStrings, useDir, usePortalContainer } from "../provider";
import { useFieldControl, useFieldLabelId } from "./field";
import { FIELD_BOX, TEXT_BOX, MENU_ITEM } from "./input-classes";

/** The box every text control shares. Height and padding follow the density tokens. */

export function Input(props: InputProps) {
  return <InputBox {...props} />;
}

type InputProps = Omit<ComponentProps<"input">, "size"> & {
  /** "lg": 64 px high with large digits, for the main number of a till. Default "md": the field height. */
  size?: "md" | "lg";
  /** Content before the text (icon, country code, Riyal sign); the box grows around it. */
  start?: ReactNode;
  end?: ReactNode;
};

/**
 * `Input` for the parts of this package. `shown` is a text that stands over the input while it has no focus, in place of
 * the input's own text (the grouped number of MoneyInput); `null` for none. With it, pass `start` and no `end`.
 */
export function InputBox({ start, end, size = "md", className, shown, ...props }: InputProps & { shown?: string | null }) {
  const p = useFieldControl(props);
  const lg = size === "lg";
  const box = cn(TEXT_BOX, lg && "h-16 text-2xl font-semibold tabular-nums");
  const adorn = cn("flex shrink-0 items-center text-fg-3 [&_:where(svg:not([data-riyal]))]:size-4", lg && "[&_:where(svg:not([data-riyal]))]:size-6");
  if (!start && !end) return <input className={cn(box, className)} {...p} />;
  // w-full: without a width, the input's intrinsic width (large with Arabic fonts) sets the width of every parent.
  const field = (
    <input
      className={cn(
        "h-full w-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-3",
        // The fill colour too: the browser gives an autofilled text its own colour, and both texts would show.
        shown && "peer not-forced-colors:not-focus:text-transparent not-forced-colors:not-focus:[-webkit-text-fill-color:transparent]",
      )}
      {...p}
    />
  );
  // The second text starts where the input's own text starts: a page may pad or align the input. It runs after each render,
  // and writes only what differs: a write makes the browser lay out again at the next field, and a table can have hundreds.
  const follow = (over: HTMLSpanElement | null) => {
    if (!over) return;
    const from = getComputedStyle(over.previousElementSibling!);
    const own = getComputedStyle(over);
    for (const key of ["font", "textAlign", "paddingLeft", "paddingRight"] as const) if (own[key] !== from[key]) over.style[key] = from[key];
  };
  return (
    <div
      className={cn(
        box,
        "flex items-center gap-2 has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-3 has-[input:focus-visible]:outline-fg",
        (p["aria-invalid"] === true || p["aria-invalid"] === "true") && "border-danger",
        p.disabled && "cursor-not-allowed opacity-50",
        // A grid for `shown`: the second text takes the cell of the input, so the two have one place at every width.
        shown !== undefined && "relative grid grid-cols-[auto_1fr]",
        className,
      )}
    >
      {start && <span className={adorn}>{start}</span>}
      {field}
      {shown && (
        // Generated text, so the page's text holds the number one time. Cut with "…", never to another number.
        <span
          ref={follow}
          aria-hidden
          data-shown={shown}
          className="pointer-events-none absolute inset-0 col-start-2 col-end-3 row-start-1 row-end-2 flex items-center text-start before:min-w-0 before:flex-1 before:truncate before:content-[attr(data-shown)] peer-focus:hidden forced-colors:hidden"
        />
      )}
      {end && <span className={adorn}>{end}</span>}
    </div>
  );
}

/** Grows with its text up to 24 rem, then scrolls. `rows` sets the lowest height (without it, 128 px). */
export function Textarea({ className, rows, style, ...props }: ComponentProps<"textarea">) {
  const asked = rows !== undefined;
  return (
    <textarea
      rows={rows ?? 4}
      // A content-sized field ignores `rows`: the lowest height says it (lines, the padding and the border).
      style={asked ? ({ "--p-rows": rows, ...style } as CSSProperties) : style}
      className={cn(FIELD_BOX, "field-sizing-content max-h-96 px-(--p-control-px) py-3 [overflow-wrap:anywhere] placeholder:text-fg-3", asked ? "min-h-[calc(var(--p-rows)*1lh+1.5rem+2px)]" : "min-h-32", className)}
      {...useFieldControl(props)}
    />
  );
}

export type SelectOption = { value: string; label: ReactNode; disabled?: boolean };

const MENU = "z-(--p-z-overlay) overflow-hidden rounded-field border border-line bg-raised text-fg shadow-overlay";

// Radix does not allow an item with the value "": the "no value" item uses this private value.
const EMPTY = "__p-empty__";

export function Select({
  options,
  placeholder,
  valueText,
  emptyLabel,
  className,
  id,
  "aria-label": label,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...root
}: ComponentProps<typeof RadixSelect.Root> & {
  options: SelectOption[];
  placeholder?: ReactNode;
  /** What the closed menu shows instead of the chosen item's text (a short code, for example). */
  valueText?: ReactNode;
  /**
   * Adds a first item with this label for "no value": the value "" (or undefined) shows it as chosen, and choosing it calls `onValueChange("")`.
   * The `placeholder` and `valueText` do not show for it. Do not combine it with `required`: an empty item means no value is allowed.
   */
  emptyLabel?: ReactNode;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
}) {
  const container = usePortalContainer();
  const [own, setOwn] = useState(root.defaultValue ?? "");
  const rtl = useDir() === "rtl";
  const { required, ...trigger } = useFieldControl({ id, "aria-describedby": describedBy, "aria-invalid": invalid, required: root.required });
  // Control follows the key, not the value: a controlled `value={undefined}` means the empty item.
  const current = ("value" in root ? root.value : own) ?? "";
  // With emptyLabel the part holds the value itself, so "" can map to the private item and `name` can post "".
  const empty: ComponentProps<typeof RadixSelect.Root> = emptyLabel
    ? {
        name: undefined,
        defaultValue: undefined,
        value: current === "" ? EMPTY : current,
        onValueChange: (v) => {
          const next = v === EMPTY ? "" : v;
          setOwn(next);
          root.onValueChange?.(next);
        },
      }
    : {
        onValueChange: (v) => {
          setOwn(v);
          root.onValueChange?.(v);
        },
      };
  // What the closed menu shows. A plain text takes its own direction, so a Latin name in an Arabic page is cut at its end,
  // not at its start; it stays on the page's side. Other content (a badge, an icon) keeps the page's direction.
  const shown = current === "" ? (emptyLabel ?? placeholder) : (valueText ?? options.find((o) => o.value === current)?.label);
  const text = typeof shown === "string";
  return (
    <RadixSelect.Root {...root} {...empty} required={required}>
      {emptyLabel && root.name && <input type="hidden" name={root.name} value={current} form={root.form} disabled={root.disabled} />}
      <RadixSelect.Trigger
        {...trigger}
        aria-label={label}
        className={cn(TEXT_BOX, "group flex max-w-full items-center justify-between gap-2 text-start data-placeholder:text-fg-3", className)}
      >
        {/* A text clamps to one line and may break anywhere: it keeps its full width where there is room, and it does not
            push a box that takes the size of its content (a table cell, w-fit) past the screen. `truncate` cannot. */}
        <span dir={text ? "auto" : undefined} className={cn("min-w-0 flex-1", text ? cn("line-clamp-1 wrap-anywhere", rtl ? "text-right" : "text-left") : "truncate text-start")}>
          <RadixSelect.Value placeholder={placeholder}>{emptyLabel && current === "" ? undefined : valueText}</RadixSelect.Value>
        </span>
        <RadixSelect.Icon>
          <ChevronDown aria-hidden className="size-4 text-fg-3 transition-transform group-data-[state=open]:rotate-180" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal container={container}>
        <RadixSelect.Content position="popper" sideOffset={6} className={cn(MENU, "max-h-(--radix-select-content-available-height) max-w-(--radix-select-content-available-width) min-w-(--radix-select-trigger-width)")}>
          <RadixSelect.Viewport className="p-1.5">
            {emptyLabel && (
              <RadixSelect.Item value={EMPTY} className={cn(MENU_ITEM, "wrap-anywhere")}>
                <RadixSelect.ItemText>{emptyLabel}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="absolute end-3">
                  <Check aria-hidden className="size-4" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            )}
            {options.map((o) => (
              <RadixSelect.Item key={o.value} value={o.value} disabled={o.disabled} className={cn(MENU_ITEM, "wrap-anywhere")}>
                <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="absolute end-3">
                  <Check aria-hidden className="size-4" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}

/**
 * One or two thumbs (a range). Inside <Field> one thumb takes the field label. A range is a group with the
 * field label (or `aria-label`); its thumbs are named Minimum and Maximum, or `thumbLabels`.
 */
export function Slider({
  className,
  "aria-label": label,
  thumbLabels,
  ...props
}: ComponentProps<typeof RadixSlider.Root> & { /** One name per thumb. */ thumbLabels?: string[] }) {
  const s = useStrings();
  const labelledBy = useFieldLabelId();
  const thumbs = (props.value ?? props.defaultValue ?? [0]).length;
  const range = thumbs > 1;
  const names = thumbLabels ?? (thumbs === 2 ? [s.minimum, s.maximum] : []);
  return (
    <RadixSlider.Root
      role={range ? "group" : undefined}
      aria-label={range ? label : undefined}
      aria-labelledby={range && !label ? labelledBy : undefined}
      className={cn("relative flex h-6 w-full touch-none items-center select-none data-disabled:opacity-50", className)}
      {...props}
    >
      <RadixSlider.Track className="relative h-1 grow overflow-hidden rounded-pill bg-line-strong forced-colors:bg-[GrayText]">
        <RadixSlider.Range className="absolute h-full bg-primary forced-colors:bg-[Highlight]" />
      </RadixSlider.Track>
      {Array.from({ length: thumbs }, (_, i) => (
        <RadixSlider.Thumb
          key={i}
          aria-label={names[i] ?? label}
          aria-labelledby={names[i] || label ? undefined : labelledBy}
          className="block size-5 rounded-pill border-2 border-primary bg-bg transition-transform hover:scale-110"
        />
      ))}
    </RadixSlider.Root>
  );
}
