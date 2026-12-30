import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider, RecordSummary } from "../src";

const doc = (n: number) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(
      <PercentProvider lang="en">
        <RecordSummary items={Array.from({ length: n }, (_, i) => ({ id: `i${i}`, label: `L${i}`, value: "184,250.75", ...(i === 1 ? { status: { tone: "live" as const, label: "Live" } } : {}) }))} />
      </PercentProvider>,
    ),
    "text/html",
  );

test("under 18rem the cells are in one column", () => {
  for (const n of [2, 3, 6]) {
    const c = doc(n).querySelector("dl")!.classList;
    expect([c.contains("grid-cols-1"), c.contains("@[18rem]:grid-cols-2")]).toEqual([true, true]);
  }
});
test("padding and the size of a value follow the width, in rem", () => {
  const d = doc(2);
  const cell = d.querySelector("dl > div")!.classList;
  expect([cell.contains("px-3"), cell.contains("@[24rem]:px-4")]).toEqual([true, true]);
  for (const el of [d.querySelector("dd")!, d.querySelector("dl > div:nth-child(2) dd > span")!]) {
    for (const c of ["text-sm", "@[10rem]:text-base", "@[11rem]:text-lg"]) expect(el.classList.contains(c)).toBe(true);
  }
});
