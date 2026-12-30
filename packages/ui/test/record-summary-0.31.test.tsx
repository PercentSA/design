import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider, RecordSummary } from "../src";

import { useDom } from "./dom";

useDom();

const html = (n: number, wrap?: boolean, media?: boolean) =>
  renderToStaticMarkup(
    <PercentProvider lang="en">
      <RecordSummary media={media ? <span>m</span> : undefined} items={Array.from({ length: n }, (_, i) => ({ id: `i${i}`, label: `L${i}`, value: `V${i}`, hint: "hint", ...(wrap ? { wrap } : {}) }))} />
    </PercentProvider>,
  );
const dl = (h: string) => new DOMParser().parseFromString(h, "text/html").querySelector("dl")!;
const cols = (h: string) => dl(h).className.split(" ").filter((c) => c.includes("grid-cols"));

// items → [below 36rem, from 36rem, one row from]
const TABLE: Record<number, string[]> = {
  1: ["grid-cols-1"],
  2: ["grid-cols-1", "@[18rem]:grid-cols-2"],
  3: ["grid-cols-1", "@[18rem]:grid-cols-2", "@xl:grid-cols-3"],
  4: ["grid-cols-1", "@[18rem]:grid-cols-2", "@3xl:grid-cols-4"],
  5: ["grid-cols-1", "@[18rem]:grid-cols-2", "@xl:grid-cols-3", "@[60rem]:grid-cols-5"],
  6: ["grid-cols-1", "@[18rem]:grid-cols-2", "@xl:grid-cols-3", "@6xl:grid-cols-6"],
};

describe("RecordSummary 0.31 columns", () => {
  for (const n of [1, 2, 3, 4, 5, 6]) {
    test(`${n} item(s)`, () => {
      expect(cols(html(n)).sort()).toEqual([...TABLE[n]!].sort());
    });
  }
  test("each cell is a size container; the value is one step smaller in a narrow cell", () => {
    const d = new DOMParser().parseFromString(html(3), "text/html");
    for (const cell of d.querySelectorAll("dl > div")) expect(cell.classList.contains("@container")).toBe(true);
    const value = d.querySelector("dd")!;
    expect(value.classList.contains("text-sm")).toBe(true);
    expect(value.classList.contains("@[11rem]:text-lg")).toBe(true);
  });
  test("value and hint wrap anywhere, never break-words", () => {
    const h = html(2);
    expect(h).toContain("wrap-anywhere");
    expect(h).not.toContain("break-words");
    const d = new DOMParser().parseFromString(h, "text/html");
    expect(d.querySelectorAll("dd")[1]!.className).toContain("wrap-anywhere");
  });
  test("an item with wrap keeps no line-clamp-2", () => {
    const h = html(2, true);
    expect(h).not.toContain("line-clamp-2");
    expect(h).toContain("wrap-anywhere");
  });
  test("the column queries measure an own container, so media does not narrow the cells", () => {
    const d = new DOMParser().parseFromString(html(6, false, true), "text/html");
    const list = d.querySelector("dl")!;
    const area = list.parentElement!;
    expect(area.classList.contains("@container")).toBe(true);
    expect(area.classList.contains("flex-1")).toBe(true);
    expect(area.previousElementSibling!.textContent).toBe("m");
    expect(area.parentElement!.className).toContain("@xl:flex-row");
    expect(list.className).toContain("@6xl:grid-cols-6");
  });
});
