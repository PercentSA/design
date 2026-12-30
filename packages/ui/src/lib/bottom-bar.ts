"use client";

import { useSyncExternalStore } from "react";

// The bars that stay at the bottom of the screen (FormBar, the footers of sheets and dialogs). The Toaster stands above
// them, and a field that takes the focus scrolls clear of them.
const bars = new Map<HTMLElement, HTMLElement>(); // bar → its scroll box
const listeners = new Set<() => void>();
// The end of an animation too: a bar in a sheet that slides up is below the screen when it mounts.
const MOVES = ["scroll", "resize", "animationend", "transitionend"];
const moved = () => listeners.forEach((listener) => listener());

function take() {
  let gap = 0;
  for (const bar of bars.keys()) {
    const r = bar.getBoundingClientRect();
    // Only a bar that is at the bottom edge now: at the end of a short page it stands higher, and a message has room below it.
    if (r.height && r.top < innerHeight && r.bottom >= innerHeight - 1) gap = Math.max(gap, innerHeight - r.top);
  }
  return gap;
}

function scrollBox(el: HTMLElement) {
  for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return document.documentElement;
}

// The padding itself is in styles.css, which takes it away while a list or a menu is open.
function pad(box: HTMLElement) {
  let height = 0;
  for (const [bar, its] of bars) if (its === box && bar.offsetHeight) height = Math.max(height, bar.offsetHeight + 8);
  box.toggleAttribute("data-bottom-bar", height > 0);
  if (height) box.style.setProperty("--p-bottom-bar", `${height}px`);
  else box.style.removeProperty("--p-bottom-bar");
}

function attach(bar: HTMLElement | null) {
  if (!bar) return;
  const box = scrollBox(bar);
  if (!bars.size) for (const type of MOVES) addEventListener(type, moved, { capture: true, passive: true });
  bars.set(bar, box);
  const update = () => {
    pad(box);
    moved();
  };
  const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
  size?.observe(bar);
  update();
  return () => {
    size?.disconnect();
    bars.delete(bar);
    if (!bars.size) for (const type of MOVES) removeEventListener(type, moved, { capture: true });
    update();
  };
}

/** The ref of a bar that stays at the bottom of the screen or of a sheet: `ref={useBottomBar()}`. */
export const useBottomBar = () => attach;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

/** How much of the bottom of the screen the bars take, in px. */
export const useBottomGap = () => useSyncExternalStore(subscribe, take, () => 0);
