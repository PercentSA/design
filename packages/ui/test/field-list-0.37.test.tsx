import { expect, test } from "bun:test";
import { act } from "react";
import { Autocomplete, Combobox, TagInput } from "../src";
import { click, mount, useDom } from "./dom";

useDom();
const noop = () => {};
// As wide as the field, and at least 18rem where the screen has room.
const WIDTH = "w-[max(var(--radix-popper-anchor-width),min(18rem,var(--radix-popper-available-width)))]";

const listOf = async (el: HTMLElement) => {
  const input = el.querySelector("input")!;
  await click(input);
  return document.querySelector('[role="listbox"]')!.className.split(" ");
};

test("the list of a narrow field is wider than the field", async () => {
  expect(await listOf(await mount(<Combobox aria-label="City" options={[{ value: "a", label: "Riyadh" }]} value={null} onValueChange={noop} />))).toContain(WIDTH);
});

const words = [{ value: "Riyadh" }];

test.each([
  ["Autocomplete", <Autocomplete key="a" aria-label="City" value="Ri" onValueChange={noop} suggestions={words} />],
  ["TagInput", <TagInput key="t" aria-label="City" values={[]} onValuesChange={noop} suggestions={words} />],
])("so is the list of %s", async (_, field) => {
  const input = (await mount(field)).querySelector("input")!;
  await act(async () => {
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true }));
  });
  expect(document.querySelector('[role="listbox"]')!.className.split(" ")).toContain(WIDTH);
});
