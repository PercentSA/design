import { describe, expect, test } from "bun:test";
import { useState } from "react";
import { PercentProvider, PeriodPicker, type Period, type PeriodKind } from "../src";
import { click, mount, useDom } from "./dom";

useDom();

const month: Period = { kind: "month", from: "2026-09-01", to: "2026-09-30" };

// The DOM of the tests has no layout: these classes keep the picker inside a narrow screen with large text.
test("the kinds go to more rows and the list is not wider than its row", async () => {
  const el = await mount(<PeriodPicker value={month} onValueChange={() => {}} today="2026-09-30" />);
  expect(el.querySelector('[role="radio"]')!.parentElement!.className.split(" ")).toContain("flex-wrap");
  expect(el.querySelector('[role="combobox"]')!.className.split(" ")).toContain("min-w-[min(11rem,100%)]");
  // The label is not cut: a cut label loses its year.
  expect(el.querySelector('[role="combobox"]')!.className).toContain("line-clamp-none");
});

let last: Period | null = null;
function Picker({ first = month, ...props }: { first?: Period } & Partial<Parameters<typeof PeriodPicker>[0]>) {
  const [value, setValue] = useState(first);
  return (
    <PeriodPicker
      value={value}
      onValueChange={(p) => {
        last = p;
        setValue(p);
      }}
      kinds={["day", "week", "month"]}
      today="2026-09-30"
      {...props}
    />
  );
}
const radio = (name: string) => [...document.querySelectorAll('[role="radio"]')].find((r) => r.textContent === name)!;
const list = () => document.querySelector('[role="combobox"]')!;
const week = { kind: "week" as PeriodKind, from: "2026-09-26", to: "2026-10-02" };

describe("day and week", () => {
  test("a kind switch gives the day or the week that holds the end of the period", async () => {
    await mount(<Picker weekStart={6} />);
    await click(radio("Week"));
    expect(last).toEqual(week);
    await click(radio("Day"));
    expect(last).toEqual({ kind: "day", from: "2026-10-02", to: "2026-10-02" });
    await click(radio("Month"));
    expect(last).toEqual({ kind: "month", from: "2026-10-01", to: "2026-10-31" });
  });

  test("a week is a list of weeks, each with its two days from left to right", async () => {
    await mount(
      <PercentProvider lang="ar">
        <Picker first={week} weekStart={6} />
      </PercentProvider>,
    );
    expect(list().getAttribute("aria-label")).toBe("أسبوع");
    expect(list().querySelector('[dir="ltr"]')!.textContent).toBe("26/09/2026 – 02/10/2026");
    await click(list());
    const options = [...document.querySelectorAll('[role="option"]')];
    expect(options).toHaveLength(26);
    expect(options[1]!.querySelector('[dir="ltr"]')!.textContent).toBe("19/09/2026 – 25/09/2026");
    await click(options[1]!);
  });

  test("a Hijri week shows its Hijri days and the era", async () => {
    await mount(<Picker first={{ kind: "week", from: "2026-02-15", to: "2026-02-21" }} calendar="hijri" />);
    expect(list().textContent).toMatch(/^27\/08\/1447 – 04\/09\/1447 AH$/);
  });

  test("a day is a date field; the chosen day is a period of one day", async () => {
    await mount(<Picker first={{ kind: "day", from: "2026-09-30", to: "2026-09-30" }} />);
    expect(document.querySelector('[role="combobox"]')).toBeNull();
    const field = document.querySelector<HTMLButtonElement>('button[aria-haspopup="dialog"]')!;
    expect(field.textContent).toBe("30 September 2026");
    await click(field);
    await click(document.querySelector('[data-day="2026-09-12"]')!);
    expect(last).toEqual({ kind: "day", from: "2026-09-12", to: "2026-09-12" });
    expect(field.textContent).toBe("12 September 2026");
  });

  test("the default kinds are as before", async () => {
    await mount(<PeriodPicker value={month} onValueChange={() => {}} today="2026-09-30" />);
    expect([...document.querySelectorAll('[role="radio"]')].map((r) => r.textContent)).toEqual(["Month", "Quarter", "Year", "Custom"]);
  });
});
