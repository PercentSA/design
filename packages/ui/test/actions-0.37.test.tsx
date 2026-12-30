import { describe, expect, test } from "bun:test";
import { act } from "react";
import { Button, PercentProvider, SegmentedControl } from "../src";

import { click, mount, press, useDom } from "./dom";

useDom();

const ui = (node: React.ReactNode, lang: "en" | "ar" = "en") => mount(<PercentProvider lang={lang}>{node}</PercentProvider>);

describe("Button count", () => {
  test("a badge from the middle of the icon, not read as part of the name", async () => {
    const el = await ui(<Button iconOnly aria-label="Notifications, 3 new" count={3}><svg /></Button>, "ar");
    const badge = el.querySelector("button > span")!;
    expect(badge.textContent).toBe("3");
    expect(badge.getAttribute("aria-hidden")).toBe("true");
    for (const c of ["absolute", "start-1/2", "bottom-1/2", "pointer-events-none"]) expect(badge.classList.contains(c)).toBe(true);
    // The position is logical, so the badge itself must keep the direction of the page.
    expect(badge.hasAttribute("dir")).toBe(false);
    expect(el.querySelector("button")!.hasAttribute("count")).toBe(false);
  });
  test("shows only with iconOnly", async () => {
    const el = await ui(<Button {...({ count: 3 } as object)}>Open</Button>);
    expect(el.querySelector("button")!.textContent).toBe("Open");
    expect(el.querySelector("button")!.hasAttribute("count")).toBe(false);
  });
  test("a link as an icon button has it too", async () => {
    const el = await ui(<Button asChild iconOnly aria-label="Notifications, 3 new" count="9+"><a href="#n"><svg /></a></Button>);
    expect(el.querySelector("a > span")!.textContent).toBe("9+");
    expect(el.querySelector("a > svg")).not.toBeNull();
  });
});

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
  test("the radius is that of a pill of one row, so more rows do not make an ellipse", async () => {
    const b = await cls({ wrap: true });
    expect(b.classList.contains("rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-sm)/2))]")).toBe(true);
    expect(b.classList.contains("rounded-control")).toBe(false);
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

describe("SegmentedControl activation", () => {
  const options = [{ value: "a", label: "Open" }, { value: "b", label: "Done" }];
  const setup = async (activation?: "manual") => {
    const calls: string[] = [];
    const el = await ui(<SegmentedControl aria-label="State" defaultValue="a" options={options} activation={activation} onValueChange={(v) => calls.push(v)} />);
    const [a, b] = [...el.querySelectorAll<HTMLElement>('[role="radio"]')];
    await act(async () => a!.focus());
    await press(a!, { key: "ArrowRight" });
    // Radix moves the focus in a timer.
    await act(() => new Promise<void>((r) => setTimeout(r, 0)));
    return { calls, a: a!, b: b! };
  };

  test("by default the choice follows the focus", async () => {
    const { calls, b } = await setup();
    expect(document.activeElement).toBe(b);
    expect(calls).toEqual(["b"]);
    expect(b.getAttribute("aria-checked")).toBe("true");
  });
  test("manual: an arrow moves the focus only; Space or Enter (a click of a button) chooses", async () => {
    const { calls, a, b } = await setup("manual");
    expect(document.activeElement).toBe(b);
    expect(calls).toEqual([]);
    expect(a.getAttribute("aria-checked")).toBe("true");
    await click(b);
    expect(calls).toEqual(["b"]);
    expect(b.getAttribute("aria-checked")).toBe("true");
  });
});
