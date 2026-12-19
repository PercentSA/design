import { describe, expect, test } from "bun:test";
import { act } from "react";
import { PercentProvider } from "../src";
import { BarChart } from "../src/components/charts/bar-chart";
import { mount, press, useDom } from "./dom";

useDom();

const data = [
  { m: "Jan", income: 10, costs: 4 },
  { m: "Feb", income: 12, costs: 6 },
  { m: "Mar", income: 9, costs: 5 },
];
const base = { data, x: "m", series: [{ key: "income", label: "Income" }, { key: "costs", label: "Costs" }], title: "Money", height: 240 };
type Call = [string, number, string | undefined];

describe("BarChart onSelectPoint", () => {
  test("a click on a bar gives its x label, row index and series key", async () => {
    const calls: Call[] = [];
    const el = await mount(<PercentProvider lang="en"><BarChart {...base} onSelectPoint={(x, i, k) => calls.push([x, i, k])} /></PercentProvider>);
    const rect = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 640, height: 240, right: 640, bottom: 240, x: 0, y: 0, toJSON() {} }) as DOMRect;
    try {
      const bars = el.querySelectorAll("rect[data-bar]");
      expect(bars.length).toBe(6);
      await act(async () => {
        bars[4]!.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 350, clientY: 100 }));
      });
      expect(calls).toEqual([["Feb", 1, "costs"]]);
      // A click beside the bars (the plot) gives no series, and an old click does not leak into it.
      await act(async () => {
        el.querySelector("svg")!.parentElement!.parentElement!.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 350, clientY: 100 }));
      });
      expect(calls.at(-1)).toEqual(["Feb", 1, undefined]);
    } finally {
      Element.prototype.getBoundingClientRect = rect;
    }
  });

  test("Enter on the focused chart gives the row and no series", async () => {
    const calls: Call[] = [];
    const el = await mount(<PercentProvider lang="en"><BarChart {...base} onSelectPoint={(x, i, k) => calls.push([x, i, k])} /></PercentProvider>);
    const fig = el.querySelector("figure")!;
    await press(fig, { key: "Home" });
    await press(fig, { key: "ArrowRight" });
    await press(fig, { key: "Enter" });
    expect(calls).toEqual([["Feb", 1, undefined]]);
  });

  test("the hint shows only with the prop", async () => {
    const withProp = await mount(<PercentProvider lang="en"><BarChart {...base} onSelectPoint={() => {}} /></PercentProvider>);
    expect(withProp.textContent).toContain("Press Enter to open the chosen point.");
    const without = await mount(<PercentProvider lang="en"><BarChart {...base} /></PercentProvider>);
    expect(without.textContent).not.toContain("Press Enter to open the chosen point.");
  });
});
