import { expect, test } from "bun:test";
import { TimeInput } from "../src";
import { mount, useDom } from "./dom";

useDom();

// Two step buttons of the control height and 3.5rem for the number: with touch sizes (44 px) the number stays readable.
test("the hour and minute boxes grow with the step buttons", async () => {
  const el = await mount(<TimeInput value="10:45" onValueChange={() => {}} />);
  const boxes = [...el.querySelectorAll('input:not([type="hidden"])')].map((input) => input.parentElement!.className.split(" "));
  expect(boxes).toHaveLength(2);
  for (const box of boxes) expect(box).toContain("w-[calc(var(--p-control-h-xs)*2+3.5rem)]");
});
