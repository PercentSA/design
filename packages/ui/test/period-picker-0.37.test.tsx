import { expect, test } from "bun:test";
import { PeriodPicker, type Period } from "../src";
import { mount, useDom } from "./dom";

useDom();

const month: Period = { kind: "month", from: "2026-09-01", to: "2026-09-30" };

// The DOM of the tests has no layout: these classes keep the picker inside a narrow screen with large text.
test("the kinds go to more rows and the list is not wider than its row", async () => {
  const el = await mount(<PeriodPicker value={month} onValueChange={() => {}} today="2026-09-30" />);
  expect(el.querySelector('[role="radio"]')!.parentElement!.className.split(" ")).toContain("flex-wrap");
  expect(el.querySelector('[role="combobox"]')!.className.split(" ")).toContain("min-w-[min(11rem,100%)]");
  // The label is not cut: a cut label loses its year.
  expect(el.querySelector('[role="combobox"]')!.className).toContain("line-clamp-none");
});
