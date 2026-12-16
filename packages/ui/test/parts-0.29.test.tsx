// DecimalInput, ScanInput, TreeTable, Combobox option description, SettingsSection one column (0.29.0).
import { describe, expect, test, mock } from "bun:test";
import { act, useState, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Combobox, DecimalInput, PercentProvider, ScanInput, SettingsSection, TreeTable } from "../src";
import { click, mount, useDom } from "./dom";

useDom();
const noop = () => {};

const type = (input: HTMLInputElement, value: string, caret?: number) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
    if (caret !== undefined) input.setSelectionRange(caret, caret);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const labelledBy = (el: Element) =>
  (el.getAttribute("aria-labelledby") ?? "")
    .split(" ")
    .map((id) => document.getElementById(id)?.textContent)
    .join(" ");

// DecimalInput keeps its text in state and records every onValueChange.
function Dec({ seen = [], initial = "", ...props }: Partial<ComponentProps<typeof DecimalInput>> & { seen?: string[]; initial?: string }) {
  const [value, setValue] = useState(initial);
  return (
    <DecimalInput
      aria-label="Amount"
      scale={2}
      {...props}
      value={value}
      onValueChange={(t) => {
        seen.push(t);
        setValue(t);
      }}
    />
  );
}
const field = () => document.querySelector<HTMLInputElement>("input")!;
const typed = async (scale: 0 | 1 | 2 | 3 | 4, raw: string) => {
  await mount(<Dec scale={scale} />);
  await type(field(), raw);
  return field().value;
};

describe("DecimalInput", () => {
  test("reads Arabic and Persian digits and the Arabic decimal mark", async () => {
    expect(await typed(2, "١٢٫٥")).toBe("12.5");
    document.body.innerHTML = "";
    expect(await typed(2, "۳.۲۵")).toBe("3.25");
  });

  test("keeps at most scale decimals and one point", async () => {
    const cases: [0 | 2, string, string][] = [
      [2, "1.234", "1.23"],
      [2, "1..2", "1.2"],
      [2, "1.", "1."],
      [2, "-3", "3"],
      [2, "1,250.5", "1250.5"],
      [2, "10,5", "10.5"],
      [0, "12.5", "12"],
      [0, "1,250", "1250"],
    ];
    for (const [scale, raw, want] of cases) {
      document.body.innerHTML = "";
      expect(await typed(scale, raw)).toBe(want);
    }
  });

  test("a leading point stays while typing and gets its zero on blur", async () => {
    const seen: string[] = [];
    await mount(<Dec seen={seen} />);
    await type(field(), ".5");
    expect(field().value).toBe(".5");
    await act(async () => field().dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
    expect(field().value).toBe("0.5");
    expect(seen.at(-1)).toBe("0.5");
  });

  test("a digit typed or deleted before the point is kept", async () => {
    await mount(<Dec initial="1.25" />);
    await type(field(), "10.25", 2);
    expect(field().value).toBe("10.25");
    document.body.innerHTML = "";
    await mount(<Dec initial="12.5" />);
    await type(field(), "1.5", 1);
    expect(field().value).toBe("1.5");
  });

  test("blur drops a lone point and a trailing point", async () => {
    for (const [raw, want] of [[".", ""], ["1.", "1"]] as const) {
      document.body.innerHTML = "";
      await mount(<Dec />);
      await type(field(), raw);
      await act(async () => field().dispatchEvent(new FocusEvent("focusout", { bubbles: true })));
      expect(field().value).toBe(want);
    }
  });

  test("gives text, never a number", async () => {
    const seen: string[] = [];
    await mount(<Dec seen={seen} />);
    await type(field(), "0.10");
    expect(seen.at(-1)).toBe("0.10");
    document.body.innerHTML = "";
    await mount(<Dec scale={4} />);
    await type(field(), "12345678901234.5678");
    expect(field().value).toBe("12345678901234.5678");
  });

  test("marks a value outside min and max without a float", async () => {
    const invalid = (initial: string) => {
      document.body.innerHTML = "";
      return mount(<Dec initial={initial} min="1" max="100.5" />).then(() => field().getAttribute("aria-invalid"));
    };
    expect(await invalid("0.5")).toBe("true");
    expect(await invalid("100.51")).toBe("true");
    expect(await invalid("100.50")).toBeNull();
    expect(await invalid("1")).toBeNull();
    expect(await invalid("")).toBeNull();
  });

  test("keeps the caret where the person types", async () => {
    await mount(<Dec initial="1.25" />);
    field().focus();
    await type(field(), "1x.25", 2);
    expect(field().value).toBe("1.25");
    expect(field().selectionStart).toBe(1);
  });

  test("passes the input props on", async () => {
    await mount(<Dec name="price" id="p" aria-describedby="hint" disabled />);
    const i = field();
    expect([i.name, i.id, i.getAttribute("aria-describedby"), i.disabled]).toEqual(["price", "p", "hint", true]);
    expect(i.getAttribute("inputmode")).toBe("decimal");
    expect(i.getAttribute("dir")).toBe("ltr");
    expect(i.getAttribute("autocomplete")).toBe("off");
    document.body.innerHTML = "";
    await mount(<Dec scale={0} autoComplete="transaction-amount" />);
    expect(field().getAttribute("inputmode")).toBe("numeric");
    expect(field().getAttribute("autocomplete")).toBe("transaction-amount");
  });
});

describe("Combobox option description", () => {
  const options = [{ value: "a", label: "Noura", description: "050 123 4567" }];
  const input = () => document.querySelector<HTMLInputElement>('[role="combobox"]')!;
  const optionTexts = () => [...document.querySelectorAll('[role="option"]')].map((o) => o.textContent);

  test("shows on a second line; the input shows the label only", async () => {
    function Box() {
      const [v, setV] = useState<string | null>(null);
      return <Combobox aria-label="Person" options={options} value={v} onValueChange={setV} />;
    }
    await mount(<Box />);
    await click(input());
    const opt = document.querySelector('[role="option"]')!;
    expect(opt.textContent).toContain("Noura");
    expect(opt.textContent).toContain("050 123 4567");
    expect([...opt.querySelectorAll("span")].some((s) => s.textContent === "050 123 4567" && s.className.includes("text-fg-3"))).toBe(true);
    await click(opt);
    expect(input().value).toBe("Noura");
  });

  test("the filter finds an option by its description", async () => {
    await mount(<Combobox aria-label="Person" options={options} value={null} onValueChange={noop} />);
    await type(input(), "4567");
    expect(optionTexts()).toHaveLength(1);
    await type(input(), "xyz");
    expect(optionTexts()).toHaveLength(0);
  });

  test("create compares the label, not the description", async () => {
    await mount(
      <Combobox aria-label="Person" options={[{ value: "a", label: "Noura", description: "Riyadh" }]} value={null} onValueChange={noop} onCreate={noop} />,
    );
    await type(input(), "Riyadh");
    expect(optionTexts()).toHaveLength(2);
    expect(optionTexts()[0]).toContain("Noura");
    expect(optionTexts()[1]).toContain("Riyadh");
  });
});

describe("ScanInput", () => {
  const CODE = "6281000000017";
  function Scan({ onScan, onSubmit = noop }: { onScan: (c: string) => void; onSubmit?: () => void }) {
    return (
      <form onSubmit={onSubmit}>
        <ScanInput aria-label="Scan" onScan={onScan} />
      </form>
    );
  }
  const enter = async () => {
    const e = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
    await act(async () => void field().dispatchEvent(e));
    return e;
  };

  test("Enter sends the code, clears, keeps the focus and stops the form submit", async () => {
    const onScan = mock((_: any) => {});
    const spy = mock(() => {});
    await mount(<Scan onScan={onScan} onSubmit={spy} />);
    field().focus();
    await type(field(), CODE);
    const e = await enter();
    expect(e.defaultPrevented).toBe(true);
    expect(onScan.mock.calls).toEqual([[CODE]]);
    expect(field().value).toBe("");
    expect(document.activeElement).toBe(field());
    expect(spy).toHaveBeenCalledTimes(0);
    const again = await enter();
    expect(again.defaultPrevented).toBe(true);
    expect(onScan).toHaveBeenCalledTimes(1);
  });

  test("ends a fast key series without Enter", async () => {
    const onScan = mock((_: any) => {});
    await mount(<Scan onScan={onScan} />);
    // Every render must finish within 30 ms; on a very slow runner this can fail.
    for (let n = 1; n <= CODE.length; n++) await type(field(), CODE.slice(0, n));
    await wait(120);
    expect(onScan.mock.calls).toEqual([[CODE]]);
    expect(field().value).toBe("");
  });

  test("waits for Enter when a person types", async () => {
    const onScan = mock((_: any) => {});
    await mount(<Scan onScan={onScan} />);
    for (const t of ["1", "12", "123", "1234"]) {
      await type(field(), t);
      await wait(60);
    }
    await wait(150);
    expect(onScan).toHaveBeenCalledTimes(0);
    await enter();
    expect(onScan.mock.calls).toEqual([["1234"]]);
  });

  test("reads Arabic digits", async () => {
    const onScan = mock((_: any) => {});
    await mount(<Scan onScan={onScan} />);
    await type(field(), "٦٢٨١");
    await enter();
    expect(onScan.mock.calls).toEqual([["6281"]]);
  });
});

describe("TreeTable", () => {
  type Row = { id: string; parentId: string | null; name: string };
  const ROWS: Row[] = [
    { id: "drinks", parentId: null, name: "Drinks" },
    { id: "juice", parentId: "drinks", name: "Juice" },
    { id: "water", parentId: "juice", name: "Water" },
  ];
  const COLUMNS = [{ key: "name", header: "Name" }];
  const tree = (p: Partial<ComponentProps<typeof TreeTable<Row>>> = {}) => (
    <TreeTable caption="Categories" rows={ROWS} columns={COLUMNS} expanded={["drinks"]} onExpandedChange={noop} {...p} />
  );
  const bodyRows = () => [...document.querySelectorAll("tbody tr")];
  const toggle = (n: number) => bodyRows()[n]!.querySelector("button[aria-expanded]")!;

  test("shows the children of an expanded row only, indented", async () => {
    await mount(tree());
    const rows = bodyRows();
    expect(rows.map((r) => r.textContent?.replace(/^(Collapse|Expand)/, ""))).toEqual(["Drinks", "Juice"]);
    expect(rows[1]!.getAttribute("data-level")).toBe("2");
    const pad = (r: Element) => parseFloat((r.querySelector("td") as HTMLElement).style.paddingInlineStart);
    expect(pad(rows[1]!)).toBeGreaterThan(pad(rows[0]!));
  });

  test("the toggle names its row and reports the change", async () => {
    const onExpandedChange = mock((_: any) => {});
    await mount(tree({ onExpandedChange }));
    expect(toggle(0).getAttribute("aria-expanded")).toBe("true");
    expect(labelledBy(toggle(0))).toBe("Collapse Drinks");
    await click(toggle(0));
    expect(onExpandedChange.mock.calls.at(-1)).toEqual([[]]);
    expect(labelledBy(toggle(1))).toBe("Expand Juice");
    await click(toggle(1));
    expect(onExpandedChange.mock.calls.at(-1)).toEqual([["drinks", "juice"]]);
  });

  test("a row without children has no toggle", async () => {
    await mount(tree({ expanded: ["drinks", "juice"] }));
    expect(bodyRows()).toHaveLength(3);
    expect(bodyRows()[2]!.querySelector("button")).toBeNull();
  });

  test("a row whose parent is missing shows as a top row", async () => {
    await mount(tree({ rows: [{ id: "x", parentId: "gone", name: "Lost" }] }));
    expect(bodyRows()[0]!.getAttribute("data-level")).toBe("1");
  });

  test("rowActions gives each row a menu named by its row", async () => {
    await mount(tree({ rowActions: () => [{ label: "Edit" }] }));
    const button = bodyRows()[0]!.querySelectorAll("button")[1]!;
    expect(labelledBy(button)).toBe("Row actions Drinks");
  });

  test("shows empty when there are no rows", async () => {
    await mount(tree({ rows: [], empty: <p>None yet</p> }));
    expect(document.body.textContent).toContain("None yet");
    document.body.innerHTML = "";
    await mount(tree({ rows: [] }));
    expect(document.body.textContent).toContain("No results");
  });

  test("a row without children has a spacer as wide as the toggle", async () => {
    await mount(tree({ expanded: ["drinks", "juice"] }));
    const size = (el: Element) => el.className.split(" ").find((c) => c.startsWith("size-"));
    const spacer = bodyRows()[2]!.querySelector("td span[aria-hidden]")!;
    expect(size(spacer)).toBeDefined();
    expect(size(spacer)).toBe(size(toggle(0)));
  });

  test("indents with a logical property and mirrors the chevron in Arabic", async () => {
    await mount(tree({ expanded: [] }));
    expect(toggle(0).querySelector("svg")!.getAttribute("class")).toContain("rtl:-scale-x-100");
    expect((bodyRows()[0]!.querySelector("td") as HTMLElement).getAttribute("style")).toContain("padding-inline-start");
    document.body.innerHTML = "";
    await mount(<PercentProvider lang="ar">{tree()}</PercentProvider>);
    expect(labelledBy(toggle(1))).toBe("توسيع Juice");
  });
});

describe("SettingsSection", () => {
  test("a wide child scrolls inside it", () => {
    const out = renderToStaticMarkup(
      <SettingsSection title="T">
        <div />
      </SettingsSection>,
    );
    expect(out).toMatch(/<section[^>]*class="[^"]*grid-cols-1/);
    expect(out).toMatch(/class="min-w-0[^"]*divide-y/);
  });
});
