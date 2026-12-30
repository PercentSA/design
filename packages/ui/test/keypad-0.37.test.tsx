import { describe, expect, test } from "bun:test";
import { act } from "react";
import { PercentProvider, PinPad, Keypad } from "../src";

import { click, mount, press, useDom } from "./dom";

useDom();

const key = (el: Element, name: string) => [...el.querySelectorAll("button")].find((b) => b.textContent === name)!;

describe("PinPad after a check", () => {
  test("the focus goes to the grid, not to the last key, and the keyboard still counts", async () => {
    const codes: string[] = [];
    let done!: () => void;
    const el = await mount(
      <PercentProvider lang="en">
        <PinPad length={2} label="Code" onComplete={(pin) => { codes.push(pin); return new Promise<void>((r) => (done = r)); }} />
      </PercentProvider>,
    );
    await click(key(el, "1"));
    const last = key(el, "2");
    last.focus();
    await click(last);
    await act(async () => done());
    const grid = last.parentElement!;
    expect(grid.getAttribute("tabindex")).toBe("-1");
    expect(document.activeElement).toBe(grid);
    await press(grid, { key: "5" });
    await press(grid, { key: "6" });
    expect(codes).toEqual(["12", "56"]);
  });
});

describe("Keypad for an amount", () => {
  test("as before: the grid takes no focus, the pressed key gets it back", async () => {
    const ui = (disabled: boolean) => (
      <PercentProvider lang="en">
        <Keypad label="Amount" value="" onValueChange={() => {}} disabled={disabled} />
      </PercentProvider>
    );
    const { createRoot } = await import("react-dom/client");
    const el = document.createElement("div");
    document.body.append(el);
    const root = createRoot(el);
    await act(async () => root.render(ui(false)));
    const five = key(el, "5");
    five.focus();
    await click(five);
    await act(async () => root.render(ui(true)));
    five.blur();
    await act(async () => root.render(ui(false)));
    expect(document.activeElement).toBe(five);
    expect(five.parentElement!.hasAttribute("tabindex")).toBe(false);
    await act(async () => root.unmount());
  });
});
