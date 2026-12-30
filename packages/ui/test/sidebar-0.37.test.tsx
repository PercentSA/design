import { afterAll, describe, expect, spyOn, test } from "bun:test";
import { act } from "react";
import { PercentProvider, Sidebar, type SidebarSection } from "../src";

import { mount, useDom } from "./dom";

useDom();

// The test DOM has no layout: the list is 100 px high and shows 0 to 100; each row is 20 px at the place its href says.
const rect = (top: number, height: number) => ({ top, bottom: top + height, height, left: 0, right: 200, width: 200, x: 0, y: top, toJSON() {} }) as DOMRect;
let rows: Record<string, number> = {};
const boxes = spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
  if (this.tagName === "NAV") return rect(0, 100);
  const top = rows[this.getAttribute("href") ?? ""];
  return top === undefined ? rect(0, 0) : rect(top, 20);
});
afterAll(() => boxes.mockRestore());

const sections = (current: string): SidebarSection[] => [
  { title: "Sales, customers and all the contacts", collapsible: true, defaultOpen: true, items: ["/a", "/b", "/c"].map((href) => ({ href, label: href, current: href === current })) },
  { title: "Stock", items: [{ href: "/d", label: "/d", current: current === "/d" }] },
];
const ui = (current: string) => (
  <PercentProvider lang="en">
    <Sidebar sections={sections(current)} />
  </PercentProvider>
);

describe("Sidebar", () => {
  test("a heading has the height of Arabic letters, and a long one does not widen its column", async () => {
    const el = await mount(ui("/a"));
    const nav = el.querySelector("nav")!;
    expect(nav.classList.contains("grid-cols-[minmax(0,1fr)]")).toBe(true);
    const section = nav.querySelector("h2")!.parentElement!;
    expect(section.classList.contains("grid-cols-[minmax(0,1fr)]")).toBe(true);
    for (const heading of [nav.querySelector("h2 button")!, nav.querySelectorAll("h2")[1]!]) expect(heading.classList.contains("leading-[1.6]")).toBe(true);
  });

  test("the list fades at the edge that has more to show", async () => {
    const el = await mount(ui("/a"));
    expect(el.querySelector("nav")!.classList.contains("p-edges")).toBe(true);
  });

  test("the present row scrolls into the list, with one row of room; the window does not move", async () => {
    rows = { "/a": 0, "/b": 40, "/c": 300, "/d": -60 };
    const window_ = spyOn(window, "scrollTo");
    const into = spyOn(Element.prototype, "scrollIntoView");
    const { createRoot } = await import("react-dom/client");
    const el = document.createElement("div");
    document.body.append(el);
    const root = createRoot(el);
    await act(async () => root.render(ui("/c")));
    const nav = el.querySelector("nav")!;
    // 300 + 20 (row) - 100 (list) + 20 (one row of room).
    expect(nav.scrollTop).toBe(240);
    // A change of the present page: back up to a row above the list.
    await act(async () => root.render(ui("/d")));
    expect(nav.scrollTop).toBe(240 - 80);
    expect(window_).not.toHaveBeenCalled();
    expect(into).not.toHaveBeenCalled();
    window_.mockRestore();
    into.mockRestore();
    await act(async () => root.unmount());
  });

  test("a row that is in view does not move the list", async () => {
    rows = { "/b": 40 };
    const el = await mount(ui("/b"));
    expect(el.querySelector("nav")!.scrollTop).toBe(0);
  });

  test("a present row that does not show (a section that the person closed) does not move the list", async () => {
    rows = {};
    const el = await mount(ui("/c"));
    expect(el.querySelector("nav")!.scrollTop).toBe(0);
  });
});
