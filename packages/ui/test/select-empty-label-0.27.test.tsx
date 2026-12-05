import { describe, expect, test } from "bun:test";
import { useState } from "react";
import { act } from "react";
import { Select } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const OPTIONS = [
  { value: "ruh", label: "Riyadh" },
  { value: "jed", label: "Jeddah" },
];

function Box({ emptyLabel, initial }: { emptyLabel?: string; initial?: string }) {
  const [v, setV] = useState<string | undefined>(initial);
  return (
    <form>
      <Select aria-label="City" name="city" placeholder="Choose" options={OPTIONS} value={v} onValueChange={setV} emptyLabel={emptyLabel} />
      <output data-testid="v">{JSON.stringify(v)}</output>
    </form>
  );
}

const open = (el: Element) => press(el.querySelector('[role="combobox"]')!, { key: "Enter" });
const items = () => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);

describe("Select emptyLabel", () => {
  test("without it: no extra item, the placeholder shows", async () => {
    const el = await mount(<Box />);
    expect(el.querySelector('[role="combobox"]')!.textContent).toContain("Choose");
    await open(el);
    expect(items()).toEqual(["Riyadh", "Jeddah"]);
  });
  test.each([[""], [undefined]])("with it: the first item is the empty choice, chosen for %p, shown closed", async (initial) => {
    {
      const el = await mount(<Box emptyLabel="Any city" initial={initial} />);
      const box = el.querySelector('[role="combobox"]')!;
      expect(box.textContent).toContain("Any city");
      expect(box.textContent).not.toContain("Choose");
      await open(el);
      expect(items()).toEqual(["Any city", "Riyadh", "Jeddah"]);
      expect(document.querySelector('[role="option"][aria-selected="true"]')!.textContent).toBe("Any city");
    }
  });
  test("choosing it calls onValueChange(''), and name posts ''", async () => {
    const el = await mount(<Box emptyLabel="Any city" initial="ruh" />);
    expect(new FormData(el.querySelector("form")!).get("city")).toBe("ruh");
    await open(el);
    await act(async () => {
      (document.querySelector('[role="option"]') as HTMLElement).dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      (document.querySelector('[role="option"]') as HTMLElement).click();
    });
    expect(el.querySelector("output")!.textContent).toBe('""');
    expect(new FormData(el.querySelector("form")!).get("city")).toBe("");
    void click;
  });
});
