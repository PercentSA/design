import { describe, expect, test } from "bun:test";
import { PercentProvider, Timeline } from "../src";
import { mount, useDom } from "./dom";

useDom();

describe("Timeline item actions", () => {
  test("a non-empty list shows a named ghost button after the title, apart from the title button", async () => {
    const el = await mount(<Timeline onSelect={() => {}} items={[{ id: "a", title: "Build", duration: "4 s", actions: [{ label: "Retry" }] }]} />);
    const buttons = el.querySelectorAll("button");
    expect(buttons).toHaveLength(2);
    const b = buttons[1]!;
    const names = b.getAttribute("aria-labelledby")!.split(" ").map((i) => document.getElementById(i)!.textContent);
    expect(names.join(" ")).toBe("More actions Build");
    expect(b.querySelector("svg")).not.toBeNull();
    // after the duration
    expect(b.previousElementSibling?.textContent).toBe("4 s");
  });
  test("the name is Arabic in Arabic", async () => {
    const el = await mount(
      <PercentProvider lang="ar">
        <Timeline items={[{ id: "a", title: "بناء", actions: [{ label: "x" }] }]} />
      </PercentProvider>,
    );
    const b = el.querySelector("button")!;
    const names = b.getAttribute("aria-labelledby")!.split(" ").map((i) => document.getElementById(i)!.textContent);
    expect(names.join(" ")).toBe("إجراءات أخرى بناء");
  });
  test("no actions or an empty list: no button, no title id, the title row as 0.26.4", async () => {
    const el = await mount(<Timeline items={[{ id: "a", title: "A", duration: "1 s" }, { id: "b", title: "B", duration: "2 s", actions: [] }]} />);
    expect(el.querySelectorAll("button")).toHaveLength(0);
    for (const li of el.querySelectorAll("li")) {
      const title = [...li.querySelectorAll("span")].find((x) => x.textContent === "A" || x.textContent === "B")!;
      expect(title.hasAttribute("id")).toBe(false);
      const row = title.parentElement!;
      expect(row.children).toHaveLength(2);
      expect(row.children[1]!.className).toBe("shrink-0 text-xs text-fg-3 tabular-nums");
    }
  });
  test("with actions and no shown status word, the duration moves to the end, next to the button", async () => {
    const el = await mount(<Timeline items={[{ id: "a", title: "Build", status: "done", duration: "4 s", actions: [{ label: "Retry" }] }]} />);
    const b = el.querySelector("button")!;
    expect(b.previousElementSibling!.className).toContain("ms-auto");
  });
  test("with a shown status word, the word keeps the end margin and the duration does not take one", async () => {
    const el = await mount(<Timeline items={[{ id: "a", title: "Build", status: "failed", duration: "4 s", actions: [{ label: "Retry" }] }]} />);
    const b = el.querySelector("button")!;
    expect(b.previousElementSibling!.className).not.toContain("ms-auto");
  });
  test("the actions button keeps the title row height (negative block margins)", async () => {
    const el = await mount(<Timeline items={[{ id: "a", title: "Build", actions: [{ label: "Retry" }] }]} />);
    expect(el.querySelector("button")!.className).toContain("-my-1.5");
  });
});
