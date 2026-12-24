import { describe, expect, test } from "bun:test";
import { act, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider } from "../src";
import { WeekGrid, type WeekGridCell, type WeekGridDay, type WeekGridRow } from "../src/components/week-grid";
import { click, mount, press, useDom } from "./dom";

useDom();

const DAYS: WeekGridDay[] = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d, i) => ({ date: `2026-03-0${i + 1}`, label: d, today: i === 1, off: i > 4 }));
const ROWS: WeekGridRow[] = [
  { id: "a", label: "Design", description: "First draft" },
  { id: "b", label: "Review" },
];
type Cells = Record<string, Record<string, WeekGridCell>>;
type Call = [string, string, number | null];

const day = (n: number) => DAYS[n]!.date;

function Host({ calls = [], initial = {}, rows = ROWS, lang = "en", disabled, onOpen }: { calls?: Call[]; initial?: Cells; rows?: WeekGridRow[]; lang?: "en" | "ar"; disabled?: boolean; onOpen?: (rowId: string, date: string) => void }) {
  const [cells, setCells] = useState(initial);
  return (
    <PercentProvider lang={lang}>
      <WeekGrid
        caption="Week of 1 March"
        rows={rows}
        days={DAYS}
        cells={cells}
        disabled={disabled}
        onOpen={onOpen}
        addRow={<button type="button">Add a task</button>}
        onChange={(row, date, minutes) => {
          calls.push([row, date, minutes]);
          setCells((c) => {
            const next = { ...c[row] };
            if (minutes === null) delete next[date];
            else next[date] = { ...next[date], minutes };
            return { ...c, [row]: next };
          });
        }}
      />
    </PercentProvider>
  );
}

const input = (el: Element, row: number, col: number) => el.querySelector<HTMLInputElement>(`input[data-cell="${row}-${col}"]`)!;
const type = (field: HTMLInputElement, value: string) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(field, value);
    field.dispatchEvent(new Event("input", { bubbles: true }));
  });
const focus = (field: HTMLInputElement) => act(async () => field.focus());
const active = () => document.activeElement?.getAttribute("data-cell");
const name = (field: Element) =>
  field
    .getAttribute("aria-labelledby")!
    .split(" ")
    .map((id) => document.getElementById(id)!.textContent)
    .join(" ");
const totals = (el: Element, selector: string) => [...el.querySelectorAll(selector)].map((c) => c.textContent);

describe("WeekGrid", () => {
  test("a table with row and column headers; each field is named by its row and day", async () => {
    const el = await mount(<Host initial={{ a: { [day(0)]: { minutes: 90 } } }} />);
    expect(el.querySelector("table caption")!.textContent).toBe("Week of 1 March");
    expect(el.querySelectorAll('thead th[scope="col"]')).toHaveLength(8); // 7 days and the total; the corner is no header
    expect(el.querySelectorAll('tbody th[scope="row"]')).toHaveLength(2);
    expect(el.querySelector('thead th[aria-current="date"]')!.textContent).toBe("Mon, Today");
    expect(el.querySelector("thead")!.textContent).toContain("Fri, Day off");
    expect(name(input(el, 0, 0))).toBe("Design Sun");
    expect(input(el, 0, 0).value).toBe("1:30");
    expect(input(el, 0, 1).value).toBe("");
    expect(el.textContent).toContain("Add a task");
  });

  test("the totals add minutes, not decimals", async () => {
    // Three times 20 minutes is 1:00; three times 0.33 hours is not.
    const third = { minutes: 20 };
    const el = await mount(<Host initial={{ a: { [day(0)]: third, [day(1)]: third, [day(2)]: third }, b: { [day(0)]: { minutes: 45 } } }} />);
    expect(totals(el, "[data-row-total]")).toEqual(["1:00", "0:45"]);
    expect(totals(el, "[data-day-total]")).toEqual(["1:05", "0:20", "0:20", "0:00", "0:00", "0:00", "0:00"]);
    expect(totals(el, "[data-week-total]")).toEqual(["1:45"]);
  });

  test("leaving a field calls onChange with minutes; an empty field with null", async () => {
    const calls: Call[] = [];
    const el = await mount(<Host calls={calls} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "715");
    expect(calls).toEqual([]);
    await focus(input(el, 0, 1));
    expect(calls).toEqual([["a", day(0), 435]]);
    expect(input(el, 0, 0).value).toBe("7:15");
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "");
    await focus(input(el, 0, 1));
    expect(calls.at(-1)).toEqual(["a", day(0), null]);
  });

  test("a text that cannot be read stays with an error", async () => {
    const calls: Call[] = [];
    const el = await mount(<Host calls={calls} />);
    await focus(input(el, 1, 2));
    await type(input(el, 1, 2), "760");
    await focus(input(el, 0, 0));
    expect(calls).toEqual([]);
    const bad = input(el, 1, 2);
    expect(bad.value).toBe("760");
    expect(bad.getAttribute("aria-invalid")).toBe("true");
    const message = document.getElementById(bad.getAttribute("aria-describedby")!)!;
    expect(message.textContent).toBe("Review, Tue: Enter hours and minutes up to 24:00, like 7:30.");
    expect(message.closest('[role="alert"]')).not.toBeNull();
  });

  test("Enter goes down; Escape restores the value", async () => {
    const calls: Call[] = [];
    const el = await mount(<Host calls={calls} initial={{ a: { [day(0)]: { minutes: 60 } } }} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "2");
    await press(input(el, 0, 0), { key: "Escape" });
    expect(input(el, 0, 0).value).toBe("1:00");
    // The whole value is chosen again, so the arrows move between cells.
    expect([input(el, 0, 0).selectionStart, input(el, 0, 0).selectionEnd]).toEqual([0, 4]);
    await type(input(el, 0, 0), "2");
    await press(input(el, 0, 0), { key: "Enter" });
    expect(active()).toBe("1-0");
    expect(calls).toEqual([["a", day(0), 120]]);
    // In the last row Enter reads the text and the field stays.
    await type(input(el, 1, 0), "3");
    await press(input(el, 1, 0), { key: "Enter" });
    expect(calls).toEqual([["a", day(0), 120], ["b", day(0), 180]]);
    expect(active()).toBe("1-0");
  });

  test("the arrows follow the direction", async () => {
    const el = await mount(<Host />);
    await focus(input(el, 0, 1));
    await press(input(el, 0, 1), { key: "ArrowRight" });
    expect(active()).toBe("0-2");
    await press(input(el, 0, 2), { key: "ArrowDown" });
    expect(active()).toBe("1-2");
    await press(input(el, 1, 2), { key: "ArrowLeft" });
    expect(active()).toBe("1-1");
    await press(input(el, 1, 1), { key: "ArrowUp" });
    expect(active()).toBe("0-1");
  });

  test("Arabic: left goes to the next day, right to the day before", async () => {
    const el = await mount(<Host lang="ar" />);
    await focus(input(el, 0, 1));
    await press(input(el, 0, 1), { key: "ArrowLeft" });
    expect(active()).toBe("0-2");
    await press(input(el, 0, 2), { key: "ArrowRight" });
    expect(active()).toBe("0-1");
  });

  test("left and right move the cursor until the end of the text", async () => {
    const el = await mount(<Host initial={{ a: { [day(1)]: { minutes: 450 } } }} />);
    const field = input(el, 0, 1);
    await focus(field);
    field.setSelectionRange(2, 2);
    await press(field, { key: "ArrowRight" });
    expect(active()).toBe("0-1");
    field.setSelectionRange(4, 4);
    await press(field, { key: "ArrowRight" });
    expect(active()).toBe("0-2");
    await focus(field);
    field.setSelectionRange(0, 0);
    await press(field, { key: "ArrowLeft" });
    expect(active()).toBe("0-0");
    // The whole text chosen: the field is not being edited, so the arrow moves.
    await focus(field);
    field.setSelectionRange(0, 4);
    await press(field, { key: "ArrowRight" });
    expect(active()).toBe("0-2");
    // With a modifier the key stays with the text.
    await focus(field);
    field.setSelectionRange(0, 4);
    await press(field, { key: "ArrowRight", shiftKey: true });
    expect(active()).toBe("0-1");
  });

  test("an arrow passes a cell that cannot change", async () => {
    const el = await mount(<Host initial={{ a: { [day(1)]: { minutes: 60, readOnly: true } }, b: { [day(0)]: { minutes: 0, readOnly: true } } }} />);
    await focus(input(el, 0, 0));
    await press(input(el, 0, 0), { key: "ArrowRight" });
    expect(active()).toBe("0-2");
    // Nothing that can change below: the focus stays.
    await press(input(el, 0, 2), { key: "ArrowLeft" });
    expect(active()).toBe("0-0");
    await press(input(el, 0, 0), { key: "ArrowDown" });
    expect(active()).toBe("0-0");
  });

  test("a cell that cannot change takes no key", async () => {
    const calls: Call[] = [];
    const el = await mount(<Host calls={calls} initial={{ a: { [day(0)]: { minutes: 60, readOnly: true } } }} />);
    expect(input(el, 0, 0)).toBeNull();
    expect(el.querySelector("tbody td")!.textContent).toBe("1:00");
    expect(calls).toEqual([]);
  });

  test("disabled: no field takes a key", async () => {
    const calls: Call[] = [];
    const el = await mount(<Host calls={calls} disabled initial={{ a: { [day(0)]: { minutes: 60 } } }} onOpen={() => {}} />);
    const fields = [...el.querySelectorAll("input")];
    expect(fields).toHaveLength(14);
    expect(fields.every((f) => f.disabled)).toBe(true);
    await press(input(el, 0, 0), { key: "ArrowRight" });
    await press(input(el, 0, 0), { key: "Enter" });
    expect(calls).toEqual([]);
    expect([...el.querySelectorAll<HTMLButtonElement>("[data-open]")].every((b) => b.disabled)).toBe(true);
  });

  test("a mark has its word, a note its text, a cell its details button, an invalid cell its state", async () => {
    const opened: [string, string][] = [];
    const el = await mount(
      <Host
        onOpen={(row, date) => opened.push([row, date])}
        initial={{ a: { [day(0)]: { minutes: 60, mark: { tone: "warning", label: "Waits for review" }, note: "Second round", invalid: true }, [day(1)]: { minutes: 30, readOnly: true, invalid: true } } }}
      />,
    );
    const cell = input(el, 0, 0);
    expect(cell.getAttribute("aria-invalid")).toBe("true");
    expect(document.getElementById(cell.getAttribute("aria-describedby")!)!.textContent).toBe("Waits for review");
    expect(el.querySelector('[aria-label="Note: Second round"]')).not.toBeNull();
    expect(el.textContent).toContain("Not valid");
    const open = el.querySelector<HTMLButtonElement>("[data-open]")!;
    expect(name(open)).toBe("Details Design Sun");
    await click(open);
    expect(opened).toEqual([["a", day(0)]]);
  });

  test("0 rows: a line that says so, and totals of 0:00", async () => {
    const el = await mount(<Host rows={[]} />);
    expect(el.querySelector("tbody")!.textContent).toBe("No items");
    expect(totals(el, "[data-week-total]")).toEqual(["0:00"]);
    expect(totals(el, "[data-day-total]")).toEqual(Array(7).fill("0:00"));
  });

  test("on a phone one day shows, chosen with the day switch; it starts on today", async () => {
    const el = await mount(<Host />);
    const shown = () => [...el.querySelectorAll("thead th[data-day]")].filter((h) => !h.className.includes("max-sm:hidden")).map((h) => h.textContent);
    expect(shown()).toEqual(["Mon, Today"]);
    const radios = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    expect(radios.map((r) => r.textContent)).toEqual(DAYS.map((d) => d.label as string));
    await click(radios[3]!);
    expect(shown()).toEqual(["Wed"]);
  });

  test("Arabic: the error names the row and the day with the Arabic comma", async () => {
    const el = await mount(<Host lang="ar" />);
    await focus(input(el, 1, 2));
    await type(input(el, 1, 2), "760");
    await focus(input(el, 0, 0));
    expect(el.querySelector('[role="alert"] p')!.textContent).toBe("Review، Tue: أدخل الساعات والدقائق حتى 24:00، مثل 7:30.");
  });

  test("Arabic strings", () => {
    const out = renderToStaticMarkup(
      <PercentProvider lang="ar">
        <WeekGrid caption="أسبوع" rows={ROWS} days={DAYS} cells={{}} onChange={() => {}} />
      </PercentProvider>,
    );
    expect(out).toContain("الإجمالي");
    expect(out).toContain("يوم عطلة");
    expect(out).not.toMatch(/\b(left|right|ml|mr|pl|pr)-\d/);
  });
});
