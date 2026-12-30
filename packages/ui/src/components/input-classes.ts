import { cn } from "../lib/cn";

export const FIELD_BOX =
  "w-full min-w-0 rounded-field border border-line-strong bg-field text-base text-fg transition-colors hover:border-fg-3 aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50";
export const TEXT_BOX = cn(FIELD_BOX, "h-(--p-control-h) px-(--p-control-px) placeholder:text-fg-3");

/** The panel of a dropdown or context menu. The caller adds the height limit of its Radix part, so a long menu scrolls and stays on the screen. */
export const MENU_CONTENT = "p-float z-(--p-z-overlay) min-w-[min(12rem,calc(100vw-2rem))] max-w-[min(20rem,calc(100vw-2rem))] overflow-y-auto rounded-field border border-line bg-raised p-1.5 text-fg shadow-overlay";
export const DROPDOWN_CONTENT = `${MENU_CONTENT} max-h-(--radix-dropdown-menu-content-available-height)`;

export const MENU_ITEM =
  "relative flex min-h-(--p-control-h-xs) cursor-default items-center gap-2 rounded-lg py-2 ps-3 pe-8 text-sm text-control-fg outline-none select-none data-disabled:opacity-50 data-highlighted:bg-fg/10 data-highlighted:text-fg forced-colors:data-highlighted:bg-[Highlight] forced-colors:data-highlighted:text-[HighlightText] forced-colors:data-highlighted:outline-[CanvasText] forced-colors:data-highlighted:forced-color-adjust-none forced-colors:data-highlighted:**:text-[HighlightText]";

// A disabled item with a description fades all but its text block (`data-text`): the description often says why it is blocked.
export const FADE_BUT_TEXT = "[&>:not([data-text])]:opacity-50";

// The highlighted option of a long list stays in view (runs when the highlight lands on an option).
export const inView = (el: HTMLElement | null) => el?.scrollIntoView?.({ block: "nearest" });

/** Attributes of a field for technical text (paths, keys, names): left to right, no capitals, no correction. */
export const MONO_INPUT = { dir: "ltr", autoCapitalize: "none", autoCorrect: "off", spellCheck: false } as const;
