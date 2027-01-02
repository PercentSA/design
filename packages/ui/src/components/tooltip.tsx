"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Tooltip as RadixTooltip } from "radix-ui";
import { useDir, usePortalContainer } from "../provider";
import { TOOLTIP } from "./overlay-classes";

export type OpenState = { open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void };

export type Placement = { side?: "top" | "right" | "bottom" | "left" | "start" | "end"; align?: "start" | "center" | "end" };

export function usePhysicalSide(side: Placement["side"]) {
  const rtl = useDir() === "rtl";
  return side === "start" ? (rtl ? "right" : "left") : side === "end" ? (rtl ? "left" : "right") : side;
}

/** A short label for an icon button. Works without <PercentProvider>. */
export function Tooltip({ content, children, side = "top", open, defaultOpen, onOpenChange }: OpenState & { content: ReactNode; children: ReactNode; side?: Placement["side"] }) {
  const container = usePortalContainer();
  const physical = usePhysicalSide(side);
  const [own, setOwn] = useState(defaultOpen ?? false);
  // For 300 ms after a focus open, only a close that the person caused goes through: the focus moves the page to the trigger, and that must not close it.
  // A smooth scroll can take longer: each scroll in the guard adds 200 ms, up to 1.5 s after the focus.
  // The handlers of a click, a press on the trigger, Escape and a blur raise `person` for the close that they cause.
  const guard = useRef(false);
  const person = useRef(false);
  const pointer = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const unlisten = useRef<() => void>(undefined);
  const stop = useCallback(() => {
    guard.current = false;
    clearTimeout(timer.current);
    unlisten.current?.();
    unlisten.current = undefined;
  }, []);
  const start = () => {
    stop();
    guard.current = true;
    const until = Date.now() + 1500;
    timer.current = setTimeout(stop, 300);
    const more = () => {
      if (!guard.current) return;
      clearTimeout(timer.current);
      timer.current = setTimeout(stop, Math.max(0, Math.min(200, until - Date.now())));
    };
    document.addEventListener("scroll", more, { capture: true, passive: true });
    unlisten.current = () => document.removeEventListener("scroll", more, { capture: true });
  };
  useEffect(() => stop, [stop]);
  const byPerson = () => {
    person.current = true;
    setTimeout(() => (person.current = false), 0);
  };
  const change = (next: boolean) => {
    if (!next && guard.current && !person.current) return;
    setOwn(next);
    onOpenChange?.(next);
  };
  return (
    <RadixTooltip.Provider delayDuration={300}>
      <RadixTooltip.Root open={open ?? own} onOpenChange={change}>
        <RadixTooltip.Trigger
          asChild
          onPointerDown={() => {
            pointer.current = true;
            byPerson();
          }}
          onClick={byPerson}
          onPointerUp={() => (pointer.current = false)}
          onFocus={() => {
            if (pointer.current) return;
            start();
          }}
          onBlur={() => {
            pointer.current = false;
            stop();
          }}
        >
          {children}
        </RadixTooltip.Trigger>
        <RadixTooltip.Portal container={container}>
          <RadixTooltip.Content side={physical} sideOffset={6} className={TOOLTIP} onEscapeKeyDown={byPerson}>
            {content}
          </RadixTooltip.Content>
        </RadixTooltip.Portal>
      </RadixTooltip.Root>
    </RadixTooltip.Provider>
  );
}
