import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { DecimalInput, PercentProvider } from "../src";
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
