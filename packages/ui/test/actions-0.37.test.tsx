import { describe, expect, test } from "bun:test";
import { Button, PercentProvider } from "../src";

import { mount, useDom } from "./dom";

useDom();

const ui = (node: React.ReactNode, lang: "en" | "ar" = "en") => mount(<PercentProvider lang={lang}>{node}</PercentProvider>);

describe("Button wrap", () => {
  const cls = async (props: object) => (await ui(<Button {...props}>Open the settings of the shop</Button>)).querySelector("button")!;
  const WRAP = ["h-auto", "max-w-full", "py-1", "whitespace-normal", "min-h-(--p-control-h-sm)"];
  const has = (b: Element) => WRAP.map((c) => b.classList.contains(c));

  test("the height of the size is the least height, and the label wraps", async () => {
    const b = await cls({ wrap: true });
    expect(has(b)).toEqual([true, true, true, true, true]);
    expect(b.classList.contains("whitespace-nowrap")).toBe(false);
    expect(b.classList.contains("h-(--p-control-h-sm)")).toBe(false);
    expect(b.hasAttribute("wrap")).toBe(false);
  });
  test("without wrap as before", async () => {
    const b = await cls({});
    expect([b.classList.contains("whitespace-nowrap"), b.classList.contains("h-(--p-control-h-sm)"), b.classList.contains("h-auto")]).toEqual([true, true, false]);
  });
  test("every size keeps its own least height", async () => {
    for (const [size, min] of [["sm", "min-h-(--p-control-h-xs)"], ["lg", "min-h-(--p-control-h)"], ["xl", "min-h-16"]]) {
      expect((await cls({ wrap: true, size })).classList.contains(min!)).toBe(true);
    }
  });
  test("blocked and loading keep the width", async () => {
    for (const props of [{ wrap: true, blocked: "No right" }, { wrap: true, loading: true }]) {
      const b = await cls(props);
      expect(has(b)).toEqual([true, true, true, true, true]);
    }
    // Loading keeps the hidden label in place, so the box does not change its size.
    const busy = await cls({ wrap: true, loading: true });
    expect(busy.querySelector("span.opacity-0")!.textContent).toBe("Open the settings of the shop");
  });
});
