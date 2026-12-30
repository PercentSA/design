import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { DecimalInput, MoneyInput, PercentProvider } from "../src";
import { mount, useDom } from "./dom";

useDom();

const input = (el: Element) => el.querySelector<HTMLInputElement>('input:not([type="hidden"])')!;
const type = (field: HTMLInputElement, value: string, inputType = "insertText") =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, value);
    field.dispatchEvent(new InputEvent("input", { bubbles: true, inputType }));
  });

describe("DecimalInput start", () => {
  test("the box of a field with a sign is left to right, so the sign stays before the number in Arabic", async () => {
    const el = await mount(
      <PercentProvider lang="ar">
        <DecimalInput aria-label="Price" scale={2} value="5" onValueChange={() => {}} start="%" />
      </PercentProvider>,
    );
    const box = input(el).parentElement!;
    expect(box.className.split(" ")).toContain("[direction:ltr]");
    expect(box.firstElementChild!.textContent).toBe("%");
  });
});

function Amount({ first = "", ...props }: { first?: string } & Partial<Parameters<typeof MoneyInput>[0]>) {
  const [value, setValue] = useState(first);
  return (
    <form>
      <MoneyInput aria-label="Amount" name="amount" value={value} onValueChange={setValue} {...props} />
    </form>
  );
}
const posted = (el: Element) => new FormData(el.querySelector("form")!).get("amount");

describe("MoneyInput signed", () => {
  test("takes a minus, typed or pasted", async () => {
    const el = await mount(<Amount signed />);
    await type(input(el), "-");
    expect(input(el).value).toBe("-");
    await type(input(el), "-5");
    expect(posted(el)).toBe("-5");
    await type(input(el), "-1,250.50", "insertFromPaste");
    expect(posted(el)).toBe("-1250.50");
    // A phone's number pad may have no minus key.
    expect(input(el).getAttribute("inputmode")).toBe("text");
  });

  test("without it the minus goes, and a pasted amount below zero is refused", async () => {
    const el = await mount(<Amount />);
    await type(input(el), "-5");
    expect(posted(el)).toBe("5");
    await type(input(el), "-7", "insertFromPaste");
    expect(posted(el)).toBe("5");
    expect(input(el).getAttribute("inputmode")).toBe("decimal");
  });
});

// The DOM of the tests has no layout: the second text is checked in Chrome. Here: what it says and when it is there.
describe("MoneyInput without the focus", () => {
  const shown = (el: Element) => el.querySelector<HTMLElement>("[data-shown]");

  test("shows the grouped number over the plain one; value and post stay plain", async () => {
    const el = await mount(<Amount first="1250000.50" />);
    expect(shown(el)!.getAttribute("data-shown")).toBe("1,250,000.50");
    expect(shown(el)!.getAttribute("aria-hidden")).toBe("true");
    // Not a text node: textContent, and a test that reads it, stay as they are.
    expect(shown(el)!.textContent).toBe("");
    expect(input(el).value).toBe("1250000.50");
    expect(posted(el)).toBe("1250000.50");
    // CSS alone switches: the input's own text shows while it has the focus.
    expect(input(el).className.split(" ")).toEqual(expect.arrayContaining(["peer", "not-forced-colors:not-focus:text-transparent"]));
    expect(shown(el)!.className.split(" ")).toEqual(expect.arrayContaining(["peer-focus:hidden", "forced-colors:hidden", "pointer-events-none", "col-start-2", "col-end-3", "row-start-1", "row-end-2"]));
    // It takes the cell of the input, which stays a child of the box.
    expect(input(el).parentElement!.className.split(" ")).toContain("grid");
    expect(shown(el)!.previousElementSibling).toBe(input(el));
  });

  test.each([
    ["999", null],
    ["999.99", null],
    ["", null],
    ["0.5", null],
    ["1000", "1,000"],
    ["1234.", "1,234."],
    ["-1250", "-1,250"],
  ])("%p shows %p", async (value, text) => {
    const el = await mount(<Amount first={value} signed />);
    expect(shown(el)?.getAttribute("data-shown") ?? null).toBe(text);
    if (!text) expect(input(el).className).not.toContain("text-transparent");
  });

  test("the input stays the same element when the number passes 1,000", async () => {
    const el = await mount(<Amount />);
    const field = input(el);
    await act(async () => field.focus());
    await type(field, "999");
    await type(field, "9999");
    await type(field, "99");
    expect(input(el)).toBe(field);
    expect(document.activeElement).toBe(field);
  });

  test("starts where the input's own text starts", async () => {
    const el = await mount(<Amount first="5000" style={{ textAlign: "right", paddingLeft: "8px", paddingRight: "4px" }} />);
    const { textAlign, paddingLeft, paddingRight } = shown(el)!.style;
    expect([textAlign, paddingLeft, paddingRight]).toEqual(["right", "8px", "4px"]);
  });

  test("an autofilled number does not show under the grouped one: the browser sets its colour, not its fill", async () => {
    const el = await mount(<Amount first="5000" />);
    expect(input(el).className).toContain("not-forced-colors:not-focus:[-webkit-text-fill-color:transparent]");
  });

  test("disabled: one fade, on the box", async () => {
    const el = await mount(<Amount first="5000" disabled />);
    let fades = 0;
    for (let at: Element | null = shown(el); at; at = at.parentElement) if (at.className.split(" ").includes("opacity-50")) fades++;
    expect(fades).toBe(1);
  });

  test("an empty Input and other fields have no second text", async () => {
    const el = await mount(<DecimalInput aria-label="Price" scale={2} value="5000" onValueChange={() => {}} start="%" />);
    expect(shown(el)).toBeNull();
    expect(input(el).parentElement!.querySelectorAll("span")).toHaveLength(1);
    expect(input(el).parentElement!.className.split(" ")).toContain("flex");
  });
});
