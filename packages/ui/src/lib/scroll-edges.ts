"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Tells a scroll box which sides have more to show: `data-more="start end"` (x) or `"top bottom"` (y). With the class
 * `p-edges` those sides fade. Call it in the component that renders the box: a box that mounts later is not seen.
 */
export function useScrollEdges<T extends HTMLElement>(axis: "x" | "y"): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const x = axis === "x";
      const at = Math.abs(x ? el.scrollLeft : el.scrollTop); // below 0 in Arabic
      const rest = (x ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight) - at;
      const more = [at > 1 && (x ? "start" : "top"), rest > 1 && (x ? "end" : "bottom")].filter(Boolean).join(" ");
      if (more) el.setAttribute("data-more", more);
      else el.removeAttribute("data-more");
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const size = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    // The children too: what is in the box grows while the box keeps its size (a table, a section that opens).
    for (const part of [el, ...el.children]) size?.observe(part);
    return () => {
      size?.disconnect();
      el.removeEventListener("scroll", update);
    };
  }, [axis]);
  return ref;
}
