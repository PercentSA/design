"use client";

import { useId, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { useLinkComponent } from "../provider";
import { Surface } from "./layout";

// A title link whose ::after covers its positioned parent, so the whole block is one link.
// The focus ring moves to the ::after to outline the whole block.
export const STRETCHED_LINK =
  "after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-3 focus-visible:after:outline-fg";
// On the positioned parent: other controls inside sit above the ::after, so they stay clickable.
export const ABOVE_STRETCHED_LINK =
  "[&_:is(a,button,input,select,textarea,label,time[tabindex]):not([data-stretched],.sr-only,.absolute)]:relative [&_:is(a,button,input,select,textarea,label,time[tabindex]):not([data-stretched],.sr-only,.absolute)]:z-1";

type CardProps = {
  description?: ReactNode;
  /** At the end of the header, for example a menu button or a badge. */
  action?: ReactNode;
  footer?: ReactNode;
  /** Level of the title heading. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  children?: ReactNode;
  /** `compact` for dense records: less padding, a smaller title. Default: `default`. */
  density?: "default" | "compact";
  /** Above the header, the full width of the card content: a `Thumbnail size="fill"` for a product or template tile. */
  media?: ReactNode;
  /** Dim, and `onSelect` does not fire. */
  disabled?: boolean;
  /** `marked`: a 2 px bar at the start edge (right in Arabic), for a card that needs attention. Default: `default`. */
  tone?: "default" | "marked";
  className?: string;
} & (
  | { href: string; title: ReactNode; onSelect?: undefined }
  | { href?: undefined; title: ReactNode; onSelect: () => void }
  | { href?: undefined; title?: ReactNode; onSelect?: undefined }
);

// A disabled card with a description fades all but the description: it often says why the card is blocked.
const FADE_BUT_HEAD = "[&>:not([data-head])]:opacity-50 [&>.contents>*]:opacity-50";

/**
 * A block of content on a Surface. With `href` the whole card is one link (the title is its text); buttons and links inside still work.
 * With `onSelect` the whole card is one button instead (a pickable tile: product, template, choice); a long title shows 2 lines, the full text in `title`.
 */
export function Card({ title, description, action, footer, href, onSelect, disabled, tone, media, headingLevel = 3, children, density = "default", className }: CardProps) {
  const L = useLinkComponent();
  const H = `h${headingLevel}` as const;
  const compact = density === "compact";
  const id = useId();
  const faded = disabled && !!description && "opacity-50";
  // The press button holds the title; a screen reader also hears the description and the body (price, state).
  const describedBy = onSelect ? [description && `${id}d`, children != null && children !== false && `${id}b`].filter(Boolean).join(" ") || undefined : undefined;
  return (
    <Surface data-tone={tone === "marked" ? "marked" : undefined} className={cn(tone === "marked" && "p-marked", "relative flex flex-col gap-4 [--p-avatar-ring:var(--p-surface)] [--p-chart-surface:var(--p-surface)]", compact ? "p-4" : "p-6", (href || onSelect) && cn("transition-colors", !disabled && "hover:border-fg-3", ABOVE_STRETCHED_LINK), disabled && (description ? FADE_BUT_HEAD : "opacity-50"), className)}>
      {media}
      {(title || description || action) && (
        <div data-head="" className={cn("flex flex-wrap items-start", compact ? "gap-3" : "gap-4")}>
          <div className="grid min-w-[min(8rem,100%)] flex-1 gap-1">
            {title && (
              <H className={cn("heading text-fg", compact ? "text-base" : "text-lg", faded)}>
                {href ? (
                  <L href={href} data-stretched="" className={cn(STRETCHED_LINK, "after:rounded-card")}>
                    {title}
                  </L>
                ) : onSelect ? (
                  <button
                    type="button"
                    data-stretched=""
                    disabled={disabled}
                    title={typeof title === "string" ? title : undefined}
                    aria-describedby={describedBy}
                    onClick={onSelect}
                    className={cn(STRETCHED_LINK, "line-clamp-2 text-start after:rounded-card", disabled ? "cursor-not-allowed" : "cursor-pointer")}
                  >
                    {title}
                  </button>
                ) : (
                  title
                )}
              </H>
            )}
            {description && (
              <div id={`${id}d`} className="text-sm text-fg-2">
                {description}
              </div>
            )}
          </div>
          {action && <div className={cn("max-w-full shrink-0", faded)}>{action}</div>}
        </div>
      )}
      {onSelect && children != null && children !== false ? (
        <div id={`${id}b`} className="contents">
          {children}
        </div>
      ) : (
        children
      )}
      {footer && <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-line pt-4 text-sm text-fg-2">{footer}</div>}
    </Surface>
  );
}
