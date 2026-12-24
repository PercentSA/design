import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Select } from "../src";
import { mount, press, useDom } from "./dom";

useDom();

// The DOM of the tests has no layout: these classes are what keeps the control inside its box (checked in Chrome).
test("a long option does not make the control wider than its box", () => {
  const out = renderToStaticMarkup(<Select aria-label="x" defaultValue="a" options={[{ value: "a", label: "A very long option that does not fit" }]} />);
  const [, button] = /<button[^>]* class="([^"]*)"/.exec(out)!;
  const [, text] = /<span dir="auto" class="([^"]*)"/.exec(out)!;
  expect(button!.split(" ")).toContain("max-w-full");
  // One line with an ellipsis, and a smallest width of one character, so that a box sized by its content does not grow.
  expect(text!.split(" ")).toEqual(expect.arrayContaining(["line-clamp-1", "wrap-anywhere", "min-w-0"]));
});

test("the open list is not wider than the screen, and shows the full text", async () => {
  const el = await mount(<Select aria-label="x" options={[{ value: "a", label: "A very long option that does not fit" }]} />);
  await press(el.querySelector('[role="combobox"]')!, { key: "ArrowDown" });
  const list = document.querySelector('[role="listbox"]')!;
  expect(list.className.split(" ")).toContain("max-w-(--radix-select-content-available-width)");
  const option = list.querySelector('[role="option"]')!;
  expect(option.className.split(" ")).toContain("wrap-anywhere");
  expect(option.textContent).toBe("A very long option that does not fit");
});
