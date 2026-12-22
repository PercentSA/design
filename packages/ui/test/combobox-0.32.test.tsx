import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Combobox, PercentProvider } from "../src";

const box = (size?: "sm" | "md") => {
  const el = document.createElement("div");
  el.innerHTML = renderToStaticMarkup(
    <PercentProvider lang="en">
      <Combobox size={size} options={[]} value={null} onValueChange={() => {}} aria-label="Customer" />
    </PercentProvider>,
  );
  expect(el.querySelector("input")!.getAttribute("size")).toBeNull();
  return el.querySelector("input")!.parentElement!.className.split(" ");
};

test("size sm has the toolbar height; the default has the field height", () => {
  expect(box("sm")).toContain("h-(--p-control-h-sm)");
  expect(box("sm")).not.toContain("h-(--p-control-h)");
  expect(box()).toContain("h-(--p-control-h)");
  expect(box()).not.toContain("h-(--p-control-h-sm)");
});
