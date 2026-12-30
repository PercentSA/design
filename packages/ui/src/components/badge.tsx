import type { HTMLAttributes } from "react";
import { cn } from "../lib/cn";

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
