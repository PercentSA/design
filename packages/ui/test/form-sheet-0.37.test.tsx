import { describe, expect, test } from "bun:test";
import { Button, FormSheet, PercentProvider } from "../src";
import { mount, useDom } from "./dom";

useDom();

const footer = async (side?: "bottom") => {
  await mount(
    <PercentProvider lang="en">
      <FormSheet open onOpenChange={() => {}} title="Person" side={side} onSubmit={(e) => e.preventDefault()} actions={<Button variant="secondary">Save and next</Button>}>
        x
      </FormSheet>
    </PercentProvider>,
  );
  return document.querySelector('[role="dialog"] button[type="submit"]')!.parentElement!;
};

describe("FormSheet actions", () => {
  test("they stand between Cancel and Save, and do not submit", async () => {
    const row = await footer();
    expect([...row.children].map((b) => b.textContent)).toEqual(["Cancel", "Save and next", "Save"]);
    expect(row.children[1]!.getAttribute("type")).toBe("button");
  });

  test("in a bottom sheet all three are as high as its large buttons", async () => {
    const row = await footer("bottom");
    expect(row.children).toHaveLength(3);
    expect(row.classList.contains("*:h-(--p-control-h)")).toBe(true);
  });
});
