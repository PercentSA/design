import { describe, expect, test } from "bun:test";
import { List, ListItem, PercentProvider } from "../src";

import { click, mount, useDom } from "./dom";

useDom();

const ui = (node: React.ReactNode) => mount(<PercentProvider lang="en"><List>{node}</List></PercentProvider>);

describe("ListItem", () => {
  test("passes data attributes, id and other props to the row", async () => {
    let clicks = 0;
    const el = await ui(<ListItem title="Late invoices" id="late" data-x="1" data-flip="f" onClick={() => clicks++} />);
    const li = el.querySelector("li")!;
    expect([li.id, li.getAttribute("data-x"), li.getAttribute("data-flip")]).toEqual(["late", "1", "f"]);
    await click(li);
    expect(clicks).toBe(1);
  });
  test("lg: a larger title", async () => {
    const el = await ui(<><ListItem title="A" size="lg" /><ListItem title="B" /></>);
    const titles = [...el.querySelectorAll("li > div > div:first-child")];
    expect(titles.map((t) => [t.classList.contains("text-base"), t.classList.contains("text-sm")])).toEqual([[true, false], [false, true]]);
    expect(el.querySelector("li")!.hasAttribute("size")).toBe(false);
  });
  test("a link row is described by its description and its trailing part, as a press row is", async () => {
    const el = await ui(<ListItem href="#late" title="Late invoices" description="The oldest is 24 days late" trailing="18,425" />);
    const ids = el.querySelector("a")!.getAttribute("aria-describedby")!.split(" ");
    expect(ids.map((id) => document.getElementById(id)!.textContent)).toEqual(["The oldest is 24 days late", "18,425"]);
  });
  test("a link row with a title only has no description", async () => {
    const el = await ui(<ListItem href="#late" title="Late invoices" />);
    expect(el.querySelector("a")!.hasAttribute("aria-describedby")).toBe(false);
  });
});
