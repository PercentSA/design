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
  test("no actions or an empty list: no button, as 0.26.4", async () => {
    const el = await mount(<Timeline items={[{ id: "a", title: "A" }, { id: "b", title: "B", actions: [] }]} />);
    expect(el.querySelectorAll("button")).toHaveLength(0);
  });
});
