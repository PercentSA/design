import { expect, test } from "bun:test";
import { Switch } from "../src";
import { mount, useDom } from "./dom";

useDom();

const parts = async (description?: string) => {
  const el = await mount(<Switch label="Active" description={description} />);
  const row = el.querySelector("label")!;
  const control = el.querySelector('[role="switch"]')!;
  const name = document.getElementById(row.querySelector("[id$=-label]")!.id)!;
  return { row: row.className.split(" "), control: control.className.split(" "), name: name.className.split(" ") };
};

test("with a description the switch stands beside the name, not between the two lines", async () => {
  const { row, name } = await parts("Shows in the lists");
  expect(row).toContain("items-start");
  expect(row).not.toContain("items-center");
  // The line of the name is as high as the switch.
  expect(name).toContain("leading-6");
});

test("without a description the two stay in the middle of each other", async () => {
  const { row, name } = await parts();
  expect(row).toContain("items-center");
  expect(name).not.toContain("leading-6");
});

test("a press area of 44 px on a touch screen", async () => {
  expect((await parts()).control).toContain("p-touch");
});
