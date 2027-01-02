import { describe, expect, test } from "bun:test";
import { act } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider, SegmentedControl } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const options = [
  { value: "list", label: "List", icon: <svg aria-hidden="true" data-icon="list" /> },
  { value: "grid", label: "Grid", icon: <svg aria-hidden="true" data-icon="grid" /> },
];
const setup = async (lang: "en" | "ar" = "en") => {
  const el = await mount(
    <PercentProvider lang={lang}>
      <SegmentedControl aria-label="Layout" defaultValue="list" options={options} />
    </PercentProvider>,
  );
  const [list, grid] = [...el.querySelectorAll<HTMLElement>('[role="radio"]')];
  return { el, list: list!, grid: grid! };
};
const tooltip = () => document.body.querySelector('[role="tooltip"]')?.textContent;
const focus = (el: HTMLElement) => act(async () => el.focus());
// Radix moves the focus in a timer.
const arrow = async (el: Element, key: string) => {
  await press(el, { key });
  await act(() => new Promise<void>((r) => setTimeout(r, 0)));
};

describe("SegmentedControl icon option", () => {
  test("the segment shows only the icon; the label is its name and stays out of sight", async () => {
    const { list, grid } = await setup();
    for (const [radio, name] of [[list, "List"], [grid, "Grid"]] as const) {
      expect(radio.textContent).toBe(name);
      expect(radio.querySelector("span.sr-only")!.textContent).toBe(name);
      expect(radio.querySelector("svg")).not.toBeNull();
    }
  });

  test("the label is the tooltip on focus, and the chosen state stays on the segment", async () => {
    const { list, grid } = await setup();
    expect(tooltip()).toBeUndefined();
    await focus(list);
    expect(tooltip()).toBe("List");
    // The tooltip trigger has a data-state of its own; the toggle state must win, or the fill and high contrast are lost.
    expect([list.getAttribute("data-state"), grid.getAttribute("data-state")]).toEqual(["on", "off"]);
    await focus(grid);
    expect(tooltip()).toBe("Grid");
    await click(grid);
    expect([list.getAttribute("data-state"), grid.getAttribute("data-state")]).toEqual(["off", "on"]);
  });

  test("the arrow keys move and choose as before, mirrored in Arabic", async () => {
    const en = await setup();
    await focus(en.list);
    await arrow(en.list, "ArrowRight");
    expect(document.activeElement).toBe(en.grid);
    expect(en.grid.getAttribute("aria-checked")).toBe("true");
    const ar = await setup("ar");
    await focus(ar.list);
    await arrow(ar.list, "ArrowLeft");
    expect(document.activeElement).toBe(ar.grid);
    expect(ar.grid.getAttribute("aria-checked")).toBe("true");
  });

  test("the segment keeps the least size of the control height, 32 px and 44 px on touch", async () => {
    const { list } = await setup();
    for (const c of ["min-h-(--p-control-h-xs)", "min-w-(--p-control-h-xs)"]) expect(list.classList.contains(c)).toBe(true);
  });

  test("an option without icon is as before: its words show and it has no tooltip", async () => {
    const plain = [{ value: "a", label: "Open" }, { value: "b", label: "Done" }];
    const markup = renderToStaticMarkup(<SegmentedControl aria-label="State" defaultValue="a" options={plain} />);
    expect(markup).not.toContain("sr-only");
    const el = await mount(<SegmentedControl aria-label="State" defaultValue="a" options={plain} />);
    await focus(el.querySelector<HTMLElement>('[role="radio"]')!);
    expect(tooltip()).toBeUndefined();
  });
});
