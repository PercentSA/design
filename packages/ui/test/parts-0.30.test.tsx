// QuantityInput and AllocationTable (0.30.0).
import { describe, expect, test } from "bun:test";
import { act, useState, type ComponentProps, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AllocationTable, Field, LineItemsEditor, PercentProvider, QuantityInput } from "../src";
import { click, mount, press, useDom } from "./dom";

useDom();

const type = (input: HTMLInputElement, value: string, caret?: number) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    if (caret !== undefined) input.setSelectionRange(caret, caret);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const labelledBy = (el: Element) =>
  (el.getAttribute("aria-labelledby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");

const KG = { value: "kg", label: "kg", wholeOnly: false };
const BOX = { value: "box", label: "Box", wholeOnly: true };
const UNITS = [KG, BOX];

type Seen = { values: string[]; units: string[] };
// QuantityInput keeps its value and unit in state and records each change.
function Q({ seen = { values: [], units: [] }, initial = "", first = "kg", ...props }: Partial<ComponentProps<typeof QuantityInput>> & { seen?: Seen; initial?: string; first?: string }) {
  const [value, setValue] = useState(initial);
  const [unit, setUnit] = useState(first);
  return (
    <QuantityInput
      aria-label="Quantity"
      units={UNITS}
      {...props}
      value={value}
      unit={unit}
      onValueChange={(t) => {
        seen.values.push(t);
        setValue(t);
      }}
      onUnitChange={(u) => {
        seen.units.push(u);
        setUnit(u);
      }}
    />
  );
}
const num = (root: ParentNode) => root.querySelector<HTMLInputElement>("input:not([type=hidden])")!;
const typed = async (first: string, raw: string, props: { seen?: Seen } = {}) => {
  const el = await mount(<Q first={first} {...props} />);
  await type(num(el), raw);
  return num(el);
};
const choose = async (el: Element, label: string) => {
  await press(el.querySelector('[role="combobox"]')!, { key: "ArrowDown" });
  await click([...document.querySelectorAll('[role="option"]')].find((o) => o.textContent === label)!);
};
const html = (node: ReactNode, lang: "en" | "ar" = "en") => {
  const doc = document.createElement("div");
  doc.innerHTML = renderToStaticMarkup(<PercentProvider lang={lang}>{node}</PercentProvider>);
  return doc;
};

describe("QuantityInput", () => {
  test("keeps 3 decimals for a unit that is not whole-only", async () => {
    const input = await typed("kg", "1.2345");
    expect(input.value).toBe("1.234");
    expect(input.getAttribute("inputmode")).toBe("decimal");
  });

  test("keeps whole numbers for a whole-only unit", async () => {
    const input = await typed("box", "12.5");
    expect(input.value).toBe("12");
    expect(input.getAttribute("inputmode")).toBe("numeric");
  });

  test("reads Arabic digits", async () => {
    expect((await typed("kg", "١٢٫٥")).value).toBe("12.5");
  });

  test("gives text, never a number", async () => {
    const seen: Seen = { values: [], units: [] };
    await typed("kg", "0.100", { seen });
    expect(seen.values.at(-1)).toBe("0.100");
  });

  test("a unit change keeps the value and calls only onUnitChange", async () => {
    const seen: Seen = { values: [], units: [] };
    const el = await mount(<Q initial="2.5" seen={seen} />);
    await choose(el, "Box");
    expect(seen.units).toEqual(["box"]);
    expect(seen.values.length).toBe(0);
    expect(num(el).value).toBe("2.5");
  });

  test("a value with more decimals than the new unit allows is invalid", async () => {
    const el = await mount(<Q initial="2.5" />);
    await choose(el, "Box");
    expect(num(el).getAttribute("aria-invalid")).toBe("true");
    await type(num(el), "2.53");
    expect(num(el).value).toBe("2");
    expect(num(el).hasAttribute("aria-invalid")).toBe(false);
    const whole = await mount(<Q initial="2" first="box" />);
    expect(num(whole).hasAttribute("aria-invalid")).toBe(false);
  });

  test("a whole-only unit counts only significant decimals", async () => {
    for (const v of ["5.000", "5."]) expect(num(await mount(<Q initial={v} first="box" />)).hasAttribute("aria-invalid")).toBe(false);
    expect(num(await mount(<Q initial="5.500" first="box" />)).getAttribute("aria-invalid")).toBe("true");
  });

  test("marks a value above max without a float", async () => {
    const over = await mount(<Q initial="10.001" max="10" />);
    expect(num(over).getAttribute("aria-invalid")).toBe("true");
    const ok = await mount(<Q initial="10" max="10" />);
    expect(num(ok).hasAttribute("aria-invalid")).toBe(false);
  });

  test("with one unit shows its label and no choice", async () => {
    const el = await mount(
      <form>
        <Q units={[BOX]} first="box" unitName="unit" />
      </form>,
    );
    expect(el.textContent).toContain("Box");
    expect(el.querySelector('[role="combobox"]')).toBeNull();
    expect(new FormData(el.querySelector("form")!).get("unit")).toBe("box");
    const none = await mount(<Q units={[]} />);
    expect(none.querySelector('[role="combobox"]')).toBeNull();
    expect(none.querySelector("span")).toBeNull();
  });

  test("passes the input props to the number input", async () => {
    const el = await mount(
      <form>
        <Q name="qty" id="q1" aria-describedby="hint" unitName="unit" />
        <Field label="Quantity">
          <Q aria-label={undefined} />
        </Field>
      </form>,
    );
    const first = el.querySelector<HTMLInputElement>("#q1")!;
    expect(first.getAttribute("name")).toBe("qty");
    expect(first.getAttribute("aria-describedby")).toBe("hint");
    expect(first.getAttribute("dir")).toBe("ltr");
    const field = el.querySelectorAll<HTMLInputElement>("input")[1];
    expect(el.querySelector("label")!.getAttribute("for")).toBe(field.id);
    expect(new FormData(el.querySelector("form")!).get("unit")).toBe("kg");
    await choose(el, "Box");
    expect(new FormData(el.querySelector("form")!).get("unit")).toBe("box");
    const off = await mount(<Q disabled />);
    expect(num(off).disabled).toBe(true);
    expect(off.querySelector('[role="combobox"]')!.hasAttribute("disabled")).toBe(true);
  });

  test("the unit choice is named in both languages and by the line", () => {
    expect(html(<Q />).querySelector('[role="combobox"]')!.getAttribute("aria-label")).toBe("Unit");
    expect(html(<Q />, "ar").querySelector('[role="combobox"]')!.getAttribute("aria-label")).toBe("الوحدة");
    const rows = html(
      <LineItemsEditor
        caption="Lines"
        lines={[{ id: "a" }, { id: "b" }]}
        getKey={(l) => l.id}
        columns={[{ key: "q", header: "Quantity", cell: () => <Q aria-label="Quantity" /> }]}
      />,
    );
    expect(rows.querySelectorAll('[role="combobox"]')[1].getAttribute("aria-label")).toBe("Unit, Line 2");
  });
});

type Inv = { id: string; open: string; number: string; date: string };
const INVOICES: Inv[] = [
  { id: "inv-1", open: "115.00", number: "INV-1", date: "2026-01-05" },
  { id: "inv-2", open: "57.50", number: "INV-2", date: "2026-01-20" },
];
const COLUMNS = [
  { key: "number", header: "Number" },
  { key: "date", header: "Date" },
];
function A({ calls = [], initial = {}, ...props }: Partial<ComponentProps<typeof AllocationTable<Inv>>> & { calls?: Record<string, string>[]; initial?: Record<string, string> }) {
  const [value, setValue] = useState(initial);
  return (
    <AllocationTable<Inv>
      caption="Open invoices"
      rows={INVOICES}
      columns={COLUMNS}
      applied="0.00"
      rest="0.00"
      {...props}
      value={props.value ?? value}
      onValueChange={(next) => {
        calls.push(next);
        setValue(next);
      }}
    />
  );
}
const box = (el: ParentNode, n: number) => el.querySelectorAll<HTMLInputElement>("tbody input")[n - 1];
const button = (el: ParentNode, name: string) => [...el.querySelectorAll("button")].find((b) => b.textContent === name);

describe("AllocationTable", () => {
  test("shows the given columns, the open amount and an amount box for each row", async () => {
    const el = await mount(<A />);
    const rows = [...el.querySelectorAll("tbody tr")];
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain("INV-1");
    expect(rows[0].textContent).toContain("2026-01-05");
    expect(rows[0].textContent).toContain("115.00");
    expect(rows[1].textContent).toContain("57.50");
    for (const r of rows) expect(r.querySelectorAll("input").length).toBe(1);
    expect(box(el, 1).getAttribute("inputmode")).toBe("decimal");
    expect([...el.querySelectorAll("th")].map((th) => th.textContent)).toEqual(["Number", "Date", "Open amount", "Amount to apply"]);
  });

  test("typing in a box sends the full next record", async () => {
    const calls: Record<string, string>[] = [];
    const el = await mount(<A calls={calls} value={{ "inv-1": "10.00" }} />);
    await type(box(el, 2), "20");
    expect(calls.at(-1)).toEqual({ "inv-1": "10.00", "inv-2": "20" });
  });

  test("a box above its open amount is invalid", async () => {
    const el = await mount(<A value={{ "inv-1": "115.01", "inv-2": "57.50" }} />);
    expect(box(el, 1).getAttribute("aria-invalid")).toBe("true");
    expect(box(el, 2).hasAttribute("aria-invalid")).toBe(false);
  });

  test("the fill button shows only with onFill and calls it", async () => {
    const without = await mount(<A />);
    expect(button(without, "Fill in order")).toBeUndefined();
    let n = 0;
    const el = await mount(<A onFill={() => n++} />);
    await click(button(el, "Fill in order")!);
    expect(n).toBe(1);
  });

  test("shows applied and rest as given", async () => {
    const el = await mount(<A applied="172.50" rest="0.00" />);
    expect(el.querySelector('[data-part="applied"]')!.textContent).toContain("172.50");
    const rest = el.querySelector('[data-part="rest"]')!;
    expect(rest.textContent).toContain("0.00");
    expect(rest.hasAttribute("data-state")).toBe(false);
  });

  test("a rest below zero is marked over", async () => {
    const rest = (await mount(<A rest="-15.00" />)).querySelector('[data-part="rest"]')!;
    expect(rest.getAttribute("data-state")).toBe("over");
    expect(rest.className).toContain("text-danger");
  });

  test("shows empty when there are no rows", async () => {
    const el = await mount(<A rows={[]} empty={<p>No open invoices</p>} applied="0.00" rest="0.00" />);
    expect(el.textContent).toContain("No open invoices");
    expect(el.querySelector('[data-part="applied"]')).not.toBeNull();
    expect(el.querySelector('[data-part="rest"]')).not.toBeNull();
  });

  test("the boxes are named by the amount word and the row", async () => {
    const el = await mount(<A />);
    expect(labelledBy(box(el, 1))).toBe("Amount to apply INV-1");
    const ar = await mount(
      <PercentProvider lang="ar">
        <A />
      </PercentProvider>,
    );
    expect(labelledBy(ar.querySelectorAll<HTMLInputElement>("tbody input")[0])).toBe("المبلغ المخصص INV-1");
    const own = await mount(<A amountLabel="Amount to pay" />);
    expect(labelledBy(box(own, 1))).toBe("Amount to pay INV-1");
  });

  test("disabled disables every box and the fill button", async () => {
    const el = await mount(<A disabled onFill={() => {}} />);
    expect([...el.querySelectorAll("tbody input")].every((i) => (i as HTMLInputElement).disabled)).toBe(true);
    expect((button(el, "Fill in order") as HTMLButtonElement).disabled).toBe(true);
  });
});
