import { describe, expect, test } from "bun:test";
import { DatePicker, DateRangePicker, formatDate, fromPlain, PercentProvider } from "../src";
import { mount, useDom } from "./dom";

useDom();
const noop = () => {};
const DAY = "2026-09-28";

const classes = (el: Element) => el.className.split(" ");
const trigger = (el: HTMLElement) => el.querySelector("button")!;
const count = (text: string, part: string) => text.split(part).length - 1;

describe("DatePicker in a narrow field", () => {
  test.each(["gregorian", "hijri"] as const)("has a short form of the date for %s, and the long date one time", async (calendar) => {
    const el = await mount(<DatePicker aria-label="Day" value={DAY} onValueChange={noop} defaultCalendar={calendar} />);
    const long = formatDate(fromPlain(DAY), { calendar });
    const short = el.querySelector("[data-short]")!;
    expect(short.getAttribute("data-short")).toMatch(calendar === "hijri" ? /^\d\d\/\d\d\/14\d\d$/ : /^28\/09\/2026$/);
    // The short form is for the eye only: a screen reader has the long date.
    expect(short.getAttribute("aria-hidden")).toBe("true");
    expect(classes(short)).toContain("@max-[9.5rem]:block");
    // Left to right in both languages: a field too narrow for it cuts the year's end, never the day.
    expect(short.getAttribute("dir")).toBe("ltr");
    expect(count(trigger(el).textContent!, long)).toBe(1);
    expect(trigger(el).textContent).toBe(long);
  });

  test("the short form of a Hijri date has its Hijri day, month and year", async () => {
    const el = await mount(<DatePicker aria-label="Day" value="2026-02-18" onValueChange={noop} defaultCalendar="hijri" />);
    // 18 February 2026 is 1 Ramadan 1447.
    expect(el.querySelector("[data-short]")!.getAttribute("data-short")).toBe("01/09/1447");
  });

  test("the field keeps the width of the long date where its width comes from its content", async () => {
    const el = await mount(<DatePicker aria-label="Day" value={DAY} onValueChange={noop} />);
    const sizer = el.querySelector("[data-long]")!;
    expect(sizer.getAttribute("data-long")).toBe(formatDate(fromPlain(DAY)));
    expect(sizer.getAttribute("aria-hidden")).toBe("true");
    // At least the width from which the long date shows.
    expect(classes(sizer)).toContain("min-w-[9.5rem]");
  });

  test("without a date the placeholder stays on one line", async () => {
    const el = await mount(<DatePicker aria-label="Day" value={null} onValueChange={noop} placeholder="Choose the first day" />);
    expect(classes(trigger(el).querySelector("span span")!)).toContain("truncate");
    expect(el.querySelector("[data-short]")).toBeNull();
  });
});

// The height and the text of a filter button.
const SMALL = ["h-(--p-control-h-sm)", "text-button-md", "text-control-fg"];

describe("size sm", () => {
  test("DatePicker: the height and the text of a filter button, with a date and without", async () => {
    for (const value of [null, DAY]) {
      const el = await mount(<DatePicker aria-label="Day" size="sm" value={value} onValueChange={noop} onClear={noop} />);
      expect(classes(trigger(el))).toEqual(expect.arrayContaining(SMALL));
      expect(classes(trigger(el))).not.toContain("text-base");
      expect(trigger(el).innerHTML).not.toContain("text-fg-3 grid");
      if (value) expect(classes(el.querySelector('button[aria-label="Clear date"]')!)).toContain("size-7");
    }
  });

  test("DatePicker: the default has the field height", async () => {
    const el = await mount(<DatePicker aria-label="Day" value={null} onValueChange={noop} />);
    expect(classes(trigger(el))).toContain("h-(--p-control-h)");
    expect(classes(trigger(el))).toContain("text-base");
  });

  test.each([
    ["DatePicker", <DatePicker key="d" aria-label="Day" size="sm" value={null} onValueChange={noop} />],
    ["DateRangePicker", <DateRangePicker key="r" aria-label="Days" size="sm" value={{ from: null, to: null }} onValueChange={noop} />],
  ])("%s: the empty text is not grey", async (_, field) => {
    const el = await mount(field);
    expect(trigger(el).querySelector("span[id]")!.className).not.toContain("text-fg-3");
  });

  test("DateRangePicker: the text of a filter button", async () => {
    const el = await mount(
      <PercentProvider lang="ar">
        <DateRangePicker aria-label="Days" size="sm" value={{ from: DAY, to: DAY }} onValueChange={noop} />
      </PercentProvider>,
    );
    expect(classes(trigger(el))).toEqual(expect.arrayContaining(SMALL));
    expect(classes(trigger(el))).not.toContain("text-base");
  });
});
