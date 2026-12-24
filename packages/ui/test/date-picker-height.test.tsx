import { expect, test } from "bun:test";
import { act } from "react";
import { DatePicker, DateRangePicker, FileDrop } from "../src";
import { click, mount, useDom } from "./dom";

useDom();

// The DOM of the tests has no layout: these classes are what keeps each part inside the screen (checked in Chrome).
const HEIGHT = ["max-h-(--radix-popover-content-available-height)", "overflow-y-auto"];

test("the popup of a date picker is not higher than the free space, and scrolls", async () => {
  const day = await mount(<DatePicker aria-label="Day" value={null} onValueChange={() => {}} />);
  await click(day.querySelector("button")!);
  expect(document.querySelector('[role="dialog"]')!.className.split(" ")).toEqual(expect.arrayContaining(HEIGHT));
});

test("so is the popup of a date range, with its presets", async () => {
  const range = await mount(<DateRangePicker aria-label="Days" value={{ from: null, to: null }} onValueChange={() => {}} />);
  await click(range.querySelector("button")!);
  expect(document.querySelector('[role="dialog"]')!.className.split(" ")).toEqual(expect.arrayContaining([...HEIGHT, "max-w-(--radix-popover-content-available-width)"]));
});

test("a long file name does not make the file field wider than its box", async () => {
  const el = await mount(<FileDrop name="file" />);
  const input = el.querySelector<HTMLInputElement>('input[type="file"]')!;
  await act(async () => {
    const files = new DataTransfer();
    files.items.add(new File(["x"], "WhatsApp Image 2026-12-24 at 10.22.33 AM.jpeg"));
    input.files = files.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
  const list = el.querySelector("ul")!;
  expect(list.className.split(" ")).toContain("grid-cols-1");
  expect(list.parentElement!.className.split(" ")).toContain("grid-cols-1");
});
