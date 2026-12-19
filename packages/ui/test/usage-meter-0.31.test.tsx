import { describe, expect, test } from "bun:test";
import { UsageMeter } from "../src/components/usage-meter";
import { mount, useDom } from "./dom";

useDom();

const shades = (el: Element, sel: string) => [...el.querySelectorAll(sel)].map((n) => n.getAttribute("data-shade"));

describe("UsageMeter 0.31", () => {
  test("the default value text is 44% with no space", async () => {
    const el = await mount(<UsageMeter label="Disk" value={44} />);
    expect(el.querySelector("[data-value]")!.textContent).toBe("44%");
    expect(el.querySelector("[data-track]")!.getAttribute("aria-valuetext")).toBe("44%");
  });

  test("hideValue makes the value text sr-only and keeps aria-valuetext", async () => {
    const el = await mount(<UsageMeter label="Disk" value={44} hideValue />);
    expect(el.querySelector("[data-value]")!.className).toContain("sr-only");
    expect(el.querySelector("[data-track]")!.getAttribute("aria-valuetext")).toBe("44%");
    const shown = await mount(<UsageMeter label="Disk" value={44} />);
    expect(shown.querySelector("[data-value]")!.className).not.toContain("sr-only");
  });

  test("hideValue keeps the above-limit warning visible", async () => {
    const el = await mount(<UsageMeter label="Disk" value={95} limit={{ value: 90 }} hideValue />);
    const over = el.querySelector("[data-over]")!;
    expect(over.textContent).toBe("Above limit");
    for (let n: Element | null = over; n && n !== el; n = n.parentElement) expect(n.className).not.toContain("sr-only");
    expect(el.querySelector("[data-value]")!.className).toContain("sr-only");
  });

  test("parts of the same tone get shades 1 to 4 in order, in the bar and in the legend", async () => {
    const parts = [
      { label: "A", value: 10, tone: "used" as const },
      { label: "B", value: 10, tone: "used" as const },
      { label: "C", value: 10, tone: "used" as const },
    ];
    const el = await mount(<UsageMeter label="Disk" value={null} parts={parts} />);
    expect(shades(el, "[data-fill]")).toEqual(["1", "2", "3"]);
    expect(shades(el, "li [data-swatch]")).toEqual(["1", "2", "3"]);
    const fills = [...el.querySelectorAll("[data-fill]")].map((n) => n.className);
    expect(fills[0]).toContain("bg-primary");
    expect(fills[1]).toContain("bg-primary/70");
  });

  test("one part of each tone gets shade 1; shades count per tone", async () => {
    const el = await mount(
      <UsageMeter label="Disk" value={null} parts={[{ label: "A", value: 10, tone: "used" }, { label: "B", value: 10, tone: "held" }, { label: "C", value: 10, tone: "used" }]} />,
    );
    expect(shades(el, "[data-fill]")).toEqual(["1", "1", "2"]);
  });

  test("over the limit the used parts stay warning", async () => {
    const el = await mount(<UsageMeter label="Disk" value={null} parts={[{ label: "A", value: 60, tone: "used" }, { label: "B", value: 50, tone: "used" }]} limit={{ value: 90 }} />);
    expect([...el.querySelectorAll("[data-fill]")].every((n) => n.className.includes("bg-warning"))).toBe(true);
  });
});
