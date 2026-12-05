import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { PhoneInput } from "../src";
import { mount, useDom } from "./dom";

useDom();

function Box({ saved }: { saved?: string }) {
  const [v, setV] = useState("+15551234567");
  return <PhoneInput value={v} onValueChange={setV} country="SA" onCountryChange={() => {}} savedValue={saved} aria-label="Phone" />;
}

const input = (el: Element) => el.querySelector("input[type=tel]") as HTMLInputElement;
const blur = (i: HTMLInputElement) => act(async () => i.dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
const type = async (i: HTMLInputElement, text: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(i, text);
    i.dispatchEvent(new Event("input", { bubbles: true }));
  });

describe("PhoneInput savedValue", () => {
  test("without it: the issue shows after blur", async () => {
    const el = await mount(<Box />);
    await blur(input(el));
    expect(input(el).getAttribute("aria-invalid")).toBe("true");
  });
  test("value equal to savedValue: no issue, also after blur; an edit shows it; typing it again hides it", async () => {
    const el = await mount(<Box saved="+15551234567" />);
    await blur(input(el));
    expect(input(el).getAttribute("aria-invalid")).toBeNull();
    await type(input(el), "+1555123456");
    await blur(input(el));
    expect(input(el).getAttribute("aria-invalid")).toBe("true");
    await type(input(el), "+15551234567");
    expect(input(el).getAttribute("aria-invalid")).toBeNull();
  });
});
