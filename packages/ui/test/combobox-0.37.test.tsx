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

describe("a long value", () => {
  const classes = () => input().parentElement!.className;

  test("closed with a value: cut with an ellipsis, in the direction of its own text, on the side of the page", async () => {
    await mount(<Field start="ruh" lang="ar" />);
    expect(classes()).toContain("[&_input]:text-ellipsis");
    expect(input().getAttribute("dir")).toBe("auto");
    expect(classes()).toContain("[&_input]:text-right");
    // While the list is open the field holds the typed words: the direction of the page.
    await click(input());
    expect(input().getAttribute("dir")).toBeNull();
    expect(classes()).not.toContain("[&_input]:text-right");
  });

  test("no value: no direction of its own; a dir of the app stays", async () => {
    await mount(<Field />);
    expect(input().getAttribute("dir")).toBeNull();
    document.body.innerHTML = "";
    await mount(<Field dir="ltr" />);
    expect(input().getAttribute("dir")).toBe("ltr");
  });
});

describe("Tab", () => {
  const tab = async (init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true, ...init });
    await act(async () => void input().dispatchEvent(event));
    return event;
  };

  test("with a typed text it takes the marked row, and the focus moves on", async () => {
    let seen = 0;
    await open({ onKeyDown: () => seen++ });
    await type("damm");
    const event = await tab();
    expect(picked).toEqual(["dmm"]);
    expect(input().value).toBe("Dammam");
    expect(input().getAttribute("aria-expanded")).toBe("false");
    // The key is not stopped, and the app hears it too.
    expect(event.defaultPrevented).toBe(false);
    expect(seen).toBe(1);
  });

  test("with Shift too", async () => {
    await open();
    await type("ri");
    expect((await tab({ shiftKey: true })).defaultPrevented).toBe(false);
    expect(picked).toEqual(["ruh"]);
  });

  test("without a typed text it chooses nothing", async () => {
    await open({ start: "ruh" });
    await press(input(), { key: "ArrowDown" });
    await tab();
    expect(picked).toEqual([]);
  });

  test("it does not take a disabled row", async () => {
    await open({ options: [{ value: "x", label: "Riyadh", disabled: true }] });
    await type("ri");
    await tab();
    expect(picked).toEqual([]);
  });

  test("it does not take the Add row", async () => {
    let added = 0;
    await open({ onCreate: () => added++ });
    await type("Mecca");
    await tab();
    expect(added).toBe(0);
    expect(picked).toEqual([]);
  });

  test("with a server search that still loads it takes nothing: the rows are the old ones", async () => {
    await open({ onQueryChange: () => {}, loading: true });
    await type("je");
    await tab();
    expect(picked).toEqual([]);
  });

  test("spaces are no typed text: it chooses nothing", async () => {
    await open();
    await type(" ");
    await tab();
    expect(picked).toEqual([]);
  });

  test("with a server search it does not take a row of an older text, also when the app does not say `loading` yet", async () => {
    await open({ onQueryChange: () => {} });
    await type("damm");
    await tab();
    expect(picked).toEqual([]);
  });

  test("with a server search a keyword of the row counts as its text", async () => {
    await open({ onQueryChange: () => {}, options: [{ value: "x", label: "Jeddah", keywords: ["Damm"] }] });
    await type("damm");
    await tab();
    expect(picked).toEqual(["x"]);
  });

  test("with a server search that has its rows it takes the marked one", async () => {
    await open({ onQueryChange: () => {}, options: [CITIES[1]!] });
    await type("je");
    await tab();
    expect(picked).toEqual(["jed"]);
  });
});
