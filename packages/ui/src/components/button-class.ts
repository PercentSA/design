import { cn } from "../lib/cn";

const VARIANT = {
  // forced-colors: the fill is gone there, so the button takes an edge, and a pressed one the highlight.
  primary: "bg-primary text-primary-fg font-semibold hover:bg-primary/85 forced-colors:border forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText] forced-colors:aria-pressed:outline-[CanvasText] forced-colors:aria-pressed:forced-color-adjust-none",
  // aria-pressed: the chosen one of a row of buttons, in the look of a pressed Toggle.
  secondary: "border border-line-strong text-control-fg hover:border-fg-3 hover:text-fg aria-pressed:border-fg aria-pressed:bg-surface-2 aria-pressed:text-fg forced-colors:aria-pressed:bg-[Highlight] forced-colors:aria-pressed:text-[HighlightText] forced-colors:aria-pressed:outline-[CanvasText] forced-colors:aria-pressed:forced-color-adjust-none",
  ghost: "text-control-fg hover:bg-surface-2 hover:text-fg",
  danger: "bg-danger text-danger-fg font-semibold hover:bg-danger/85 forced-colors:border",
  // aria-pressed: the chosen item of a list of link buttons (an offer or a driver whose rows show) is marked.
  link: "text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg aria-pressed:font-semibold aria-pressed:decoration-fg",
} as const;

// sm, md and lg follow the density tokens (smaller in data-density="compact"); xl is 64 px in every density.
const SIZE = {
  sm: "h-(--p-control-h-xs) px-3 text-button-sm",
  md: "h-(--p-control-h-sm) px-[18px] text-button-md",
  lg: "h-(--p-control-h) px-6 text-button-lg",
  xl: "h-16 px-8 text-lg [&_:where(svg:not([data-riyal]))]:size-5",
} as const;
const ICON_SIZE = { sm: "size-(--p-control-h-xs)", md: "size-(--p-control-h-sm)", lg: "size-(--p-control-h)", xl: "size-16 [&_:where(svg:not([data-riyal]))]:size-5" } as const;
const LINK_SIZE = { sm: "text-button-sm", md: "text-button-md", lg: "text-button-lg", xl: "text-lg" } as const;

export type ButtonVariant = keyof typeof VARIANT;
export type ButtonSize = keyof typeof SIZE;

// With wrap, the height of the size is the least height, and the radius is at most that of a pill of one row (more rows are not an ellipse).
const WRAP_SIZE = {
  sm: "min-h-(--p-control-h-xs) rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-xs)/2))]",
  md: "min-h-(--p-control-h-sm) rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-sm)/2))]",
  lg: "min-h-(--p-control-h) rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h)/2))]",
  xl: "min-h-16 rounded-[min(var(--p-radius-control,999px),2rem)]",
} as const;

/** `wrap`: a long label goes to more lines. Not for `iconOnly`. */
export const buttonClass = (variant: ButtonVariant = "primary", size: ButtonSize = "md", iconOnly = false, wrap = false) =>
  cn(
    "relative inline-flex shrink-0 items-center justify-center gap-2 rounded-control font-medium whitespace-nowrap transition-colors",
    "disabled:pointer-events-none disabled:opacity-50 [&_:where(svg:not([data-riyal]))]:size-4 [&_svg]:shrink-0",
    VARIANT[variant],
    variant === "link" ? cn("h-auto p-0", LINK_SIZE[size]) : iconOnly ? cn(ICON_SIZE[size], "p-0") : SIZE[size],
    wrap && !iconOnly && cn("max-w-full shrink text-center whitespace-normal", variant !== "link" && cn("h-auto py-1", WRAP_SIZE[size])),
  );

/**
 * The attributes of a button that is blocked now: it stays visible and focusable, refuses the press (`onPress`
 * runs instead) and names its reason through `aria-describedby`. The element `reasonId` names must stay out of the button's name.
 */
export const blockedProps = (reasonId: string, onPress?: () => void) => ({
  "aria-disabled": true as const,
  "aria-describedby": reasonId,
  className: "cursor-not-allowed opacity-50",
  onClick: (e: { preventDefault(): void }) => {
    e.preventDefault();
    onPress?.();
  },
});
