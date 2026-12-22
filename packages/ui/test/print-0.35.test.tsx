// Receipt paper (0.35.0): PrintArea paper="receipt-80" and the page rule of usePrint.
import { afterEach, describe, expect, mock, test } from "bun:test";
import { act, useRef } from "react";
import { PrintArea, usePrint } from "../src";
import { mount, useDom } from "./dom";

useDom();

const realPrint = window.print;
afterEach(() => {
  window.print = realPrint;
});

let api: ReturnType<typeof usePrint>;
let area: HTMLDivElement;

function Page({ paper }: { paper?: "a4" | "receipt-80" }) {
  api = usePrint();
  const ref = useRef<HTMLDivElement>(null);
  return (
    <PrintArea
      ref={(el) => {
        ref.current = el;
        if (el) area = el;
      }}
      paper={paper}
      orientation="landscape"
      header={<h1>Shop</h1>}
    >
      <p>Total</p>
    </PrintArea>
  );
}

/** The page rule of one print of the area, which is `px` high. */
async function rule(paper: "a4" | "receipt-80" | undefined, px = 300) {
  window.print = mock(() => {});
  await mount(<Page paper={paper} />);
  area.getBoundingClientRect = () => ({ height: px }) as DOMRect;
  await act(() => api.print(area));
  const text = document.querySelector("style[data-print-page]")!.textContent!;
  await act(async () => {
    window.dispatchEvent(new Event("afterprint"));
  });
  return text;
}

describe("page rule", () => {
  test("a4: as before", async () => {
    expect(await rule(undefined)).toBe('@page { size: A4 landscape; margin: 12mm; @bottom-center { content: counter(page) " / " counter(pages); direction: ltr } }');
  });

  test("receipt-80: 80 mm wide, the measured height rounded up, no margin, no page numbers, no orientation", async () => {
    // 300 px = 79.4 mm
    const text = await rule("receipt-80");
    expect(text).toContain("@page { size: 80mm 80mm; margin: 0 }");
    expect(text).not.toContain("counter(page)");
    expect(text).not.toContain("landscape");
    // Measured hidden on screen; the page around it adds no height on paper.
    expect(text).toContain("visibility: hidden");
    expect(text).toContain("min-height: 0 !important");
    expect(document.querySelectorAll("style[data-print-page]")).toHaveLength(0);
  });
});

describe("PrintArea receipt-80", () => {
  test("72 mm in the middle, 4 mm above and 6 mm below, the header once", async () => {
    await mount(<Page paper="receipt-80" />);
    expect(area.getAttribute("data-paper")).toBe("receipt-80");
    for (const c of ["mx-auto", "w-[72mm]", "pt-[4mm]", "pb-[6mm]", "print:pt-[4mm]", "print:pb-[6mm]"]) expect(area.classList.contains(c)).toBe(true);
    // No thead: a browser repeats a thead on every page.
    expect(area.querySelector("thead")).toBeNull();
    expect(area.textContent).toBe("ShopTotal");
  });

  test("a4 has no data-paper and keeps the table", async () => {
    await mount(<Page />);
    expect(area.hasAttribute("data-paper")).toBe(false);
    expect(area.querySelector("thead h1")?.textContent).toBe("Shop");
  });
});
