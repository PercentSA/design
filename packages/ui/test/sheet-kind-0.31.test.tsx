import { describe, expect, test } from "bun:test";
import { FieldsSheet, FormSheet, Sheet } from "../src";
import { mount, useDom } from "./dom";

useDom();

// The dialog's accessible name: the text of the element named by aria-labelledby.
const name = () => {
  const d = document.querySelector('[role="dialog"]')!;
  return document.getElementById(d.getAttribute("aria-labelledby")!)!.textContent;
};

describe("sheet kind line", () => {
  test("Sheet: the name is '<kind>: <title>' and the kind line is above the title", async () => {
    await mount(<Sheet open title="Payment" kind="Payment · 3 May" />);
    expect(name()).toBe("Payment · 3 May: Payment");
    const h = document.getElementById(document.querySelector('[role="dialog"]')!.getAttribute("aria-labelledby")!)!;
    expect(h.firstElementChild!.className).toContain("block");
    expect(h.firstElementChild!.className).toContain("text-fg-3");
    // The ": " is in the text flow at the end of the block line (not sr-only, which is absolute and gets a space on each side in a browser).
    const colon = h.firstElementChild!.querySelector("[data-kind-colon]")!;
    expect(colon.textContent).toBe(": ");
    expect(colon.className).toContain("opacity-0");
    expect(h.querySelector(".sr-only")).toBeNull();
    expect(h.firstElementChild!.textContent).toBe("Payment · 3 May: ");
  });

  test("without kind the head is as before", async () => {
    await mount(<Sheet open title="Payment" />);
    expect(name()).toBe("Payment");
    expect(document.querySelector('[role="dialog"] [data-kind-colon]')).toBeNull();
  });

  test("FormSheet passes kind", async () => {
    await mount(
      <FormSheet open kind="Draft" title="Edit" onSubmit={() => {}}>
        <p>Body</p>
      </FormSheet>,
    );
    expect(name()).toBe("Draft: Edit");
  });

  test("FieldsSheet passes kind", async () => {
    await mount(<FieldsSheet open onOpenChange={() => {}} kind="Draft" title="Edit" fields={[{ key: "a", label: "Name", value: "x" }]} onSubmit={() => {}} />);
    expect(name()).toBe("Draft: Edit");
  });
});
