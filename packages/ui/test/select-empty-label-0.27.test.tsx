import { describe, expect, test } from "bun:test";
import { useState } from "react";
import { act } from "react";
import { Select } from "../src";
import { mount, press, useDom } from "./dom";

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
  });
});

describe("Select emptyLabel, fix round 1", () => {
  test("a controlled value that goes back to undefined shows the empty item and posts ''", async () => {
    let reset = () => {};
    function Ctl() {
      const [v, setV] = useState<string | undefined>("ruh");
      reset = () => setV(undefined);
      return (
        <form>
          <Select aria-label="City" name="city" options={OPTIONS} value={v} onValueChange={setV} emptyLabel="Any city" />
        </form>
      );
    }
    const el = await mount(<Ctl />);
    await open(el);
    await act(async () => {
      const jed = [...document.querySelectorAll('[role="option"]')].find((o) => o.textContent === "Jeddah") as HTMLElement;
      jed.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      jed.click();
    });
    expect(new FormData(el.querySelector("form")!).get("city")).toBe("jed");
    await act(async () => reset());
    expect(el.querySelector('[role="combobox"]')!.textContent).toContain("Any city");
    expect(new FormData(el.querySelector("form")!).get("city")).toBe("");
  });
  test("defaultValue (uncontrolled) starts on that item, and unset starts on the empty item", async () => {
    const a = await mount(<Select aria-label="City" name="city" options={OPTIONS} defaultValue="jed" emptyLabel="Any city" />);
    expect(a.querySelector('[role="combobox"]')!.textContent).toContain("Jeddah");
    const b = await mount(<form><Select aria-label="City" name="city" options={OPTIONS} emptyLabel="Any city" /></form>);
    expect(b.querySelector('[role="combobox"]')!.textContent).toContain("Any city");
    expect(new FormData(b.querySelector("form")!).get("city")).toBe("");
  });
  test("with valueText the closed empty field shows the empty label", async () => {
    const el = await mount(<Select aria-label="City" options={OPTIONS} value="" onValueChange={() => {}} emptyLabel="Any city" valueText={<span>CODE</span>} />);
    expect(el.querySelector('[role="combobox"]')!.textContent).toContain("Any city");
    expect(el.querySelector('[role="combobox"]')!.textContent).not.toContain("CODE");
    const full = await mount(<Select aria-label="City" options={OPTIONS} value="jed" onValueChange={() => {}} emptyLabel="Any city" valueText={<span>CODE</span>} />);
    expect(full.querySelector('[role="combobox"]')!.textContent).toContain("CODE");
  });
});
