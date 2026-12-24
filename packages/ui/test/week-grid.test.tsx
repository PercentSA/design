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

const NEXT_WEEK: WeekGridDay[] = DAYS.map((d, i) => ({ ...d, date: `2026-03-${10 + i}`, today: false }));

type Outside = { cells: (next: Cells) => void; days: (next: WeekGridDay[]) => void; disabled: (next: boolean) => void };

function Host({ calls = [], initial = {}, rows = ROWS, lang = "en", disabled: locked = false, onOpen, outside }: { calls?: Call[]; initial?: Cells; rows?: WeekGridRow[]; lang?: "en" | "ar"; disabled?: boolean; onOpen?: (rowId: string, date: string) => void; outside?: Partial<Outside> }) {
  const [cells, setCells] = useState(initial);
  const [days, setDays] = useState(DAYS);
  const [disabled, setDisabled] = useState(locked);
  if (outside) Object.assign(outside, { cells: setCells, days: setDays, disabled: setDisabled });
  return (
    <PercentProvider lang={lang}>
      <WeekGrid
        caption="Week of 1 March"
        rows={rows}
        days={days}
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
const NONE = "–0:00";
const described = (field: Element) =>
  field
    .getAttribute("aria-describedby")!
    .split(" ")
    .map((id) => document.getElementById(id)!.textContent);
const totals = (el: Element, selector: string) => [...el.querySelectorAll(selector)].map((c) => c.textContent);

describe("WeekGrid", () => {
  test("a table with row and column headers; each field is named by its row and day", async () => {
    const el = await mount(<Host initial={{ a: { [day(0)]: { minutes: 90 } } }} />);
    expect(el.querySelector("table caption")!.textContent).toBe("Week of 1 March");
    expect(el.querySelectorAll('thead th[scope="col"]')).toHaveLength(8); // 7 days and the total; the corner is no header
    expect(el.querySelectorAll('tbody th[scope="row"]')).toHaveLength(2);
    expect(el.querySelector('thead th[aria-current="date"]')!.textContent).toBe("Mon, Today");
    expect(el.querySelector("thead")!.textContent).toContain("Fri, Day off");
    expect(name(input(el, 0, 0))).toBe("Design First draft Sun");
    expect(input(el, 0, 0).value).toBe("1:30");
    expect(input(el, 0, 1).value).toBe("");
    expect(el.textContent).toContain("Add a task");
  });

  test("the totals add minutes, not decimals", async () => {
    // Three times 20 minutes is 1:00; three times 0.33 hours is not.
    const third = { minutes: 20 };
    const el = await mount(<Host initial={{ a: { [day(0)]: third, [day(1)]: third, [day(2)]: third }, b: { [day(0)]: { minutes: 45 } } }} />);
    expect(totals(el, "[data-row-total]")).toEqual(["1:00", "0:45"]);
    // A day without time shows a dash; a screen reader hears 0:00.
    expect(totals(el, "[data-day-total]")).toEqual(["1:05", "0:20", "0:20", NONE, NONE, NONE, NONE]);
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
    expect(message.textContent).toBe("Review, Tue: Enter hours and minutes up to 24:00, like 7:30 or 730.");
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
    const el = await mount(<Host initial={{ a: { [day(0)]: { minutes: 60, readOnly: true } } }} />);
    const cell = el.querySelector("tbody td")!;
    expect(cell.textContent).toBe("1:00");
    // Nothing in it can take the focus, so no key reaches it.
    expect(cell.querySelectorAll("input, textarea, select, button, [tabindex], [contenteditable]")).toHaveLength(0);
  });

  test("disabled: no field takes a key", async () => {
    const calls: Call[] = [];
    const opened: unknown[] = [];
    const el = await mount(<Host calls={calls} disabled initial={{ a: { [day(0)]: { minutes: 60 } } }} onOpen={(...a) => opened.push(a)} />);
    const fields = [...el.querySelectorAll("input")];
    expect(fields).toHaveLength(14);
    expect(fields.every((f) => f.readOnly && f.getAttribute("aria-disabled") === "true")).toBe(true);
    await focus(input(el, 0, 0));
    await press(input(el, 0, 0), { key: "ArrowRight" });
    await press(input(el, 0, 0), { key: "Enter" });
    await press(input(el, 0, 0), { key: "Enter", altKey: true });
    expect(active()).toBe("0-0");
    expect(calls).toEqual([]);
    expect(opened).toEqual([]);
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
    expect(described(cell)).toEqual(["Waits for review", "Note: Second round"]);
    expect(el.querySelector('[aria-label="Note: Second round"]')).not.toBeNull();
    expect(el.textContent).toContain("Not valid");
    const open = el.querySelector<HTMLButtonElement>("[data-open]")!;
    expect(name(open)).toBe("Details Design First draft Sun");
    await click(open);
    expect(opened).toEqual([["a", day(0)]]);
  });

  test("0 rows: a line that says so, and totals of 0:00", async () => {
    const el = await mount(<Host rows={[]} />);
    expect(el.querySelector("tbody")!.textContent).toBe("No items");
    expect(totals(el, "[data-week-total]")).toEqual([NONE]);
    expect(totals(el, "[data-day-total]")).toEqual(Array(7).fill(NONE));
    expect(el.querySelector('[data-week-total] [aria-hidden]')!.textContent).toBe("–");
  });

  test("on a phone one day shows, chosen with the day switch; it starts on today", async () => {
    const el = await mount(<Host />);
    const shown = () => [...el.querySelectorAll("thead th[data-day]")].filter((h) => !h.className.includes("max-sm:hidden")).map((h) => h.textContent);
    expect(shown()).toEqual(["Mon, Today"]);
    const radios = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    expect(radios.map((r) => r.textContent)).toEqual(["Sun", "Mon, Today", "Tue", "Wed", "Thu", "Fri", "Sat"]);
    await click(radios[3]!);
    expect(shown()).toEqual(["Wed"]);
  });

  test("Arabic: the error names the row and the day with the Arabic comma", async () => {
    const el = await mount(<Host lang="ar" />);
    await focus(input(el, 1, 2));
    await type(input(el, 1, 2), "760");
    await focus(input(el, 0, 0));
    expect(el.querySelector('[role="alert"] p')!.textContent).toBe("Review، Tue: أدخل الساعات والدقائق حتى 24:00، مثل 7:30 أو 730.");
  });

  test("nothing changed: onChange is not called", async () => {
    const calls: Call[] = [];
    const el = await mount(<Host calls={calls} initial={{ a: { [day(0)]: { minutes: 60 } } }} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "1");
    await focus(input(el, 0, 1));
    await type(input(el, 0, 1), " ");
    await focus(input(el, 0, 0));
    expect(calls).toEqual([]);
  });

  test("a value from outside replaces a text that cannot be read", async () => {
    const outside: Partial<Outside> = {};
    const el = await mount(<Host outside={outside} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "abc");
    await focus(input(el, 0, 1));
    await act(async () => outside.cells!({ a: { [day(0)]: { minutes: 60 } } }));
    expect(input(el, 0, 0).value).toBe("1:00");
    expect(input(el, 0, 0).getAttribute("aria-invalid")).toBeNull();
    expect(el.querySelector('[role="alert"]')!.textContent).toBe("");
  });

  test("a value from outside does not replace the text that a person is typing", async () => {
    const calls: Call[] = [];
    const outside: Partial<Outside> = {};
    const el = await mount(<Host calls={calls} outside={outside} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "7");
    await act(async () => outside.cells!({ a: { [day(0)]: { minutes: 60 } } }));
    expect(input(el, 0, 0).value).toBe("7");
    await type(input(el, 0, 0), "7:15");
    await focus(input(el, 0, 1));
    expect(calls).toEqual([["a", day(0), 435]]);
  });

  test("disabled while a person types: the field keeps the focus, and the text is saved when the focus leaves", async () => {
    const calls: Call[] = [];
    const outside: Partial<Outside> = {};
    const el = await mount(<Host calls={calls} outside={outside} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "5");
    await act(async () => outside.disabled!(true));
    expect(active()).toBe("0-0");
    await focus(input(el, 0, 1));
    expect(calls).toEqual([["a", day(0), 300]]);
    await act(async () => outside.disabled!(false));
    expect(input(el, 0, 0).value).toBe("5:00");
  });

  test("another week while a person types: the text is saved to the day it was typed in", async () => {
    const calls: Call[] = [];
    const outside: Partial<Outside> = {};
    const el = await mount(<Host calls={calls} outside={outside} />);
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "6");
    await act(async () => outside.days!(NEXT_WEEK));
    expect(calls).toEqual([["a", day(0), 360]]);
    await act(async () => outside.days!(DAYS));
    expect(input(el, 0, 0).value).toBe("6:00");
    expect(calls).toHaveLength(1);
  });

  test("focus selects the text", async () => {
    const el = await mount(<Host initial={{ a: { [day(0)]: { minutes: 450 } } }} />);
    input(el, 0, 0).setSelectionRange(1, 1);
    await focus(input(el, 0, 0));
    expect([input(el, 0, 0).selectionStart, input(el, 0, 0).selectionEnd]).toEqual([0, 4]);
  });

  test("Enter in the last row selects the saved value again", async () => {
    const el = await mount(<Host />);
    await focus(input(el, 1, 0));
    await type(input(el, 1, 0), "9");
    await press(input(el, 1, 0), { key: "Enter" });
    expect(input(el, 1, 0).value).toBe("9:00");
    expect([input(el, 1, 0).selectionStart, input(el, 1, 0).selectionEnd]).toEqual([0, 4]);
  });

  test("a form does not send while a text cannot be read; a hidden day comes into view", async () => {
    const el = await mount(
      <form>
        <Host />
      </form>,
    );
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "abc");
    await focus(input(el, 0, 1));
    const radios = [...el.querySelectorAll<HTMLButtonElement>('[role="radio"]')];
    await click(radios[3]!);
    expect(el.querySelector("form")!.checkValidity()).toBe(false);
    await act(async () => void input(el, 0, 0).dispatchEvent(new Event("invalid", { cancelable: true })));
    expect(radios[0]!.getAttribute("aria-checked")).toBe("true");
    expect(active()).toBe("0-0");
  });

  test("on a phone an arrow shows the day it goes to", async () => {
    const el = await mount(<Host />);
    const checked = () => el.querySelector('[role="radio"][aria-checked="true"]')!.textContent;
    await focus(input(el, 0, 1));
    await press(input(el, 0, 1), { key: "ArrowRight" });
    expect(checked()).toBe("Tue");
  });

  test("on a phone the switch shows a dot on a day with a text that cannot be read", async () => {
    const el = await mount(<Host />);
    const radio = () => el.querySelector('[role="radio"]')!;
    expect(radio().querySelector("[data-unread]")).toBeNull();
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "abc");
    await focus(input(el, 0, 1));
    expect(radio().querySelector("[data-unread]")).not.toBeNull();
    expect(radio().textContent).toBe("Sun, Not valid");
  });

  test("Tab goes from field to field: the signs and the details button of a field are not in the Tab order", async () => {
    const note = { minutes: 60, note: "Second round", mark: { tone: "live" as const, label: "Approved" } };
    const el = await mount(<Host onOpen={() => {}} initial={{ a: { [day(0)]: note, [day(1)]: { ...note, readOnly: true } } }} />);
    const [first, locked] = [...el.querySelectorAll("tbody td")];
    expect([...first!.querySelectorAll("button")].map((b) => b.tabIndex)).toEqual([-1, -1, -1]);
    // A cell without a field keeps its buttons: there is no field to reach them from.
    expect([...locked!.querySelectorAll("button")].map((b) => b.tabIndex)).toEqual([0, 0, 0]);
  });

  test("Alt+Enter opens the details from the field", async () => {
    const calls: Call[] = [];
    const opened: unknown[] = [];
    const el = await mount(<Host calls={calls} onOpen={(row, date) => opened.push([row, date])} />);
    expect(input(el, 0, 0).getAttribute("aria-keyshortcuts")).toBe("Alt+Enter");
    await focus(input(el, 0, 0));
    await type(input(el, 0, 0), "2");
    await press(input(el, 0, 0), { key: "Enter", altKey: true });
    expect(opened).toEqual([["a", day(0)]]);
    // The typed text is saved before the details open.
    expect(calls).toEqual([["a", day(0), 120]]);
    expect(active()).toBe("0-0");
    expect([input(el, 0, 0).selectionStart, input(el, 0, 0).selectionEnd]).toEqual([0, 4]);
  });

  test("without onOpen, Alt+Enter shows the mark and the note", async () => {
    const el = await mount(<Host initial={{ a: { [day(0)]: { minutes: 60, note: "Second round", mark: { tone: "idle", label: "Draft" } } } }} />);
    expect(input(el, 0, 0).getAttribute("aria-keyshortcuts")).toBe("Alt+Enter");
    expect(input(el, 0, 1).getAttribute("aria-keyshortcuts")).toBeNull();
    expect(document.querySelector('[role="tooltip"]')).toBeNull();
    await focus(input(el, 0, 0));
    await press(input(el, 0, 0), { key: "Enter", altKey: true });
    expect(document.querySelector('[role="tooltip"]')!.textContent).toContain("Draft");
    expect(document.querySelector('[role="tooltip"]')!.textContent).toContain("Second round");
  });

  test("the tooltip of a sign stays open under the pointer and on focus", async () => {
    const el = await mount(<Host initial={{ a: { [day(0)]: { minutes: 60, note: "Second round" } } }} />);
    const sign = el.querySelector<HTMLButtonElement>('[aria-label="Note: Second round"]')!;
    // In one step, as a browser sends them before the next render.
    const pointer = (...types: string[]) => act(async () => types.forEach((type) => sign.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerType: "mouse" } as PointerEventInit))));
    // Longer than the delay of a tooltip.
    const later = () => act(() => new Promise<void>((r) => setTimeout(r, 450)));
    await pointer("pointerover", "pointermove");
    await later();
    expect(document.querySelector('[role="tooltip"]')!.textContent).toContain("Second round");
    await act(async () => void sign.blur());
    await act(async () => sign.focus());
    await later();
    expect(document.querySelector('[role="tooltip"]')!.textContent).toContain("Second round");
  });

  test("each mark has its own shape, and an invalid cell has a sign", async () => {
    const tones = ["live", "idle", "warning", "danger"] as const;
    const cells = Object.fromEntries(tones.map((tone, i) => [day(i), { minutes: 60, mark: { tone, label: tone } }]));
    const el = await mount(<Host initial={{ a: cells, b: { [day(0)]: { minutes: 60, invalid: true }, [day(1)]: { minutes: 60, invalid: true, readOnly: true } } }} />);
    const shapes = tones.map((tone) => el.querySelector(`button[aria-label="${tone}"] svg`)!.innerHTML);
    expect(new Set(shapes).size).toBe(4);
    expect(el.querySelectorAll("svg[data-invalid]")).toHaveLength(2);
  });

  test("two rows with the same label have different names, also in the error line", async () => {
    const rows = [
      { id: "a", label: "Design", description: "Home page" },
      { id: "b", label: "Design", description: "Checkout" },
    ];
    const el = await mount(<Host rows={rows} />);
    expect(name(input(el, 0, 0))).toBe("Design Home page Sun");
    expect(name(input(el, 1, 0))).toBe("Design Checkout Sun");
    await focus(input(el, 1, 0));
    await type(input(el, 1, 0), "abc");
    await focus(input(el, 0, 0));
    expect(el.querySelector('[role="alert"] p')!.textContent).toStartWith("Design, Checkout, Sun: ");
  });

  test("the last column is the week", async () => {
    const el = await mount(<Host />);
    expect([...el.querySelectorAll("thead th")].at(-1)!.textContent).toBe("Week");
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
