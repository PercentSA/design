import { expect, test } from "bun:test";
import type { ReactNode } from "react";
import { Textarea } from "../src";
import { mount, useDom } from "./dom";

useDom();

const ROWS = "min-h-[calc(var(--p-rows)*1lh+1.5rem+2px)]";
const area = async (node: ReactNode) => {
  const box = (await mount(node)).querySelector("textarea")!;
  return { box, classes: box.className.split(" ") };
};

test("without rows: 4 rows and 128 px at least, as before", async () => {
  const { box, classes } = await area(<Textarea aria-label="Note" />);
  expect(box.getAttribute("rows")).toBe("4");
  expect(classes).toContain("min-h-32");
  expect(classes).not.toContain(ROWS);
});

test("with rows: the height of that many lines; the field still grows with its text", async () => {
  const { box, classes } = await area(<Textarea aria-label="Note" rows={2} />);
  expect(box.getAttribute("rows")).toBe("2");
  expect(classes).not.toContain("min-h-32");
  expect(classes).toContain(ROWS);
  expect(classes).toContain("field-sizing-content");
  expect(box.style.getPropertyValue("--p-rows")).toBe("2");
});

test("a page's own minimum height and style stay", async () => {
  const { box, classes } = await area(<Textarea aria-label="Note" rows={2} className="min-h-40" style={{ width: "200px" }} />);
  expect(classes).toContain("min-h-40");
  expect(classes).not.toContain(ROWS);
  expect(box.style.width).toBe("200px");
});
