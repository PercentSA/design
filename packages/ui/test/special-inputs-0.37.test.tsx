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
