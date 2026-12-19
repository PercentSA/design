import { describe, expect, test } from "bun:test";
import { RouteTabs, type RouteTab } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const base: RouteTab[] = ["a", "b", "c", "d"].map((v) => ({ value: v, label: v, href: `#${v}` }));

describe("RouteTabs text count", () => {
  test("a text count shows in the tab", async () => {
    const el = await mount(<RouteTabs label="x" items={[{ value: "a", label: "Notices", href: "#a", count: "1 due" }]} current="a" />);
    expect(el.querySelector("nav a")!.textContent).toBe("Notices1 due");
  });

  test("a hidden tab keeps its count (text and number) in the More menu", async () => {
    const items: RouteTab[] = [...base.slice(0, 3), { value: "d", label: "Late", href: "#d", count: "1 due" }, { value: "e", label: "Other", href: "#e", count: 4 }];
    const el = await mount(<RouteTabs label="x" items={items} current="a" />);
    const more = el.querySelector<HTMLElement>("button[aria-haspopup]")!;
    await click(more);
    await press(more, { key: "Enter" });
    const menu = [...document.querySelectorAll('[role="menuitem"]')].map((m) => m.textContent);
    expect(menu).toEqual(["Late1 due", "Other4"]);
  });
});
