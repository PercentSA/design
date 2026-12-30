import { describe, expect, test } from "bun:test";
import { PercentProvider, Sidebar, type SidebarSection } from "../src";

import { mount, useDom } from "./dom";

useDom();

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
});
