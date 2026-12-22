"use client";

import { useCallback, useRef, useState, useSyncExternalStore, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { cn } from "../lib/cn";
import { PRINT_PAPER } from "./print-paper";

const subscribe = () => () => {};

// Receipt paper: 72 mm of print on an 80 mm roll.
const RECEIPT = "mx-auto w-[72mm] pt-[4mm] pb-[6mm] print:pt-[4mm] print:pb-[6mm]";

/**
 * The part of a page that `usePrint` prints (black on white in every theme), on A4 paper or an 80 mm receipt roll (`paper`). Hidden on screen.
 * After mount it renders at the end of <body>, so the print CSS can hide everything else (the page, an open sheet,
 * toasts). `header` repeats at the top of every printed page; on a receipt it prints once. `orientation` is for A4 only. On the server it renders nothing.
 */
export function PrintArea({
  ref,
  header,
  orientation = "portrait",
  paper = "a4",
  className,
  children,
}: {
  ref?: Ref<HTMLDivElement>;
  header?: ReactNode;
  orientation?: "portrait" | "landscape";
  paper?: "a4" | "receipt-80";
  className?: string;
  children: ReactNode;
}) {
  const client = useSyncExternalStore(subscribe, () => true, () => false);
  if (!client) return null;
  return createPortal(
    <div ref={ref} data-print-area="" data-orientation={orientation} data-paper={paper === "a4" ? undefined : paper} className={cn("hidden", PRINT_PAPER, paper !== "a4" && RECEIPT, className)}>
      {paper === "a4" ? (
        // A table, because the browser repeats a <thead> on every printed page.
        <table role="presentation" className="w-full">
          {header && (
            <thead>
              <tr>
                <td className="pb-4">{header}</td>
              </tr>
            </thead>
          )}
          <tbody>
            <tr>
              <td>{children}</td>
            </tr>
          </tbody>
        </table>
      ) : (
        // One page as long as the receipt, so nothing repeats.
        <>
          {header && <div className="pb-4">{header}</div>}
          {children}
        </>
      )}
    </div>,
    document.body,
  );
}

// A receipt: until the print ends the area is laid out unseen on screen, so it can be measured, and the page around it
// adds no height on paper.
const RECEIPT_CSS = `@media screen { [data-print-area][data-print-active] { display: block !important; position: fixed; top: 0; visibility: hidden } }
@media print { html, body { height: auto !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important } }`;

/**
 * `print(area)` prints one PrintArea: it marks the page, adds the page rule of its paper (A4: page numbers at the bottom; receipt: one page of 80 mm, as long as the content), waits a frame and
 * calls `window.print()`. The page is restored on `afterprint`, or at once when `window.print` throws (the promise then
 * rejects). A call while `printing` is ignored. Render the rows to print first (`flushSync` when they change just before).
 */
export function usePrint() {
  const [printing, setPrinting] = useState(false);
  const busy = useRef(false);
  const print = useCallback(async (area: HTMLElement | null) => {
    if (!area || busy.current) return;
    busy.current = true;
    setPrinting(true);
    const html = document.documentElement;
    const page = document.createElement("style");
    page.setAttribute("data-print-page", "");
    // ltr: "1 / 3" keeps its order on Arabic pages too.
    const receipt = area.dataset.paper === "receipt-80";
    page.textContent = receipt ? RECEIPT_CSS : `@page { size: A4 ${area.dataset.orientation ?? "portrait"}; margin: 12mm; @bottom-center { content: counter(page) " / " counter(pages); direction: ltr } }`;
    const restore = () => {
      removeEventListener("afterprint", restore);
      html.removeAttribute("data-printing");
      area.removeAttribute("data-print-active");
      page.remove();
      busy.current = false;
      setPrinting(false);
    };
    html.setAttribute("data-printing", "");
    area.setAttribute("data-print-active", "");
    document.head.append(page);
    addEventListener("afterprint", restore);
    await new Promise((done) => requestAnimationFrame(done));
    // CSS has no page of a fixed width and an open height ("80mm auto" is invalid, and Chrome then prints on its
    // default paper), so the height is measured, in mm rounded up.
    if (receipt) page.textContent += `\n@page { size: 80mm ${Math.ceil((area.getBoundingClientRect().height * 25.4) / 96)}mm; margin: 0 }`;
    try {
      window.print();
    } catch (error) {
      restore();
      throw error;
    }
  }, []);
  return { print, printing };
}
