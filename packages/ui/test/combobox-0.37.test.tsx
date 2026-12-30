import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { Combobox, PercentProvider, type ComboboxOption } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const CITIES: ComboboxOption[] = [
  { value: "ruh", label: "Riyadh", keywords: ["الرياض", "الْعَاصِمَة"] },
  { value: "jed", label: "Jeddah", keywords: ["جِدَّة"] },
  { value: "dmm", label: "Dammam", keywords: ["الدمام"] },
];

const input = () => document.querySelector<HTMLInputElement>('[role="combobox"]')!;
const optionTexts = () => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);
const type = (value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input(), value);
    input().dispatchEvent(new Event("input", { bubbles: true }));
  });

type Props = Partial<Parameters<typeof Combobox>[0]>;
let picked: string[] = [];
function Field({ lang = "en", start = null, ...props }: Props & { lang?: "en" | "ar"; start?: string | null }) {
  const [value, setValue] = useState<string | null>(start);
  return (
    <PercentProvider lang={lang}>
      <Combobox
        aria-label="City"
        options={CITIES}
        value={value}
        onValueChange={(v) => {
          picked.push(v);
          setValue(v);
        }}
        {...props}
      />
    </PercentProvider>
  );
}
const open = async (props: Parameters<typeof Field>[0] = {}) => {
  picked = [];
  await mount(<Field {...props} />);
  await click(input());
};

describe("keywords", () => {
  test("a word that does not show finds the option, with and without marks on the letters", async () => {
    await open();
    await type("الرياض");
    expect(optionTexts()).toEqual(["Riyadh"]);
    await type("العاصمه");
    expect(optionTexts()).toEqual(["Riyadh"]);
    await type("جده");
    expect(optionTexts()).toEqual(["Jeddah"]);
    await type("مكة");
    expect(optionTexts()).toEqual([]);
  });
});
