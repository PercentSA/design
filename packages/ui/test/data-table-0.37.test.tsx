import { describe, expect, mock, test } from "bun:test";
import { act, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DataTable, PercentProvider, type DataTableColumn, type DataTableProps } from "../src";
import { click, mount, useDom } from "./dom";

useDom();

type Row = { id: string; name: string; amount: number; note: string };
const ROWS: Row[] = [
  { id: "a", name: "INV-1", amount: 5, note: "First" },
  { id: "b", name: "INV-2", amount: 30, note: "Second" },
  { id: "c", name: "INV-3", amount: 12, note: "Third" },
];
const COLUMNS: DataTableColumn<Row>[] = [
  { key: "name", header: "Invoice" },
  { key: "amount", header: "Amount", align: "end" },
  { key: "note", header: "Note" },
];
const table = (props: Partial<DataTableProps<Row>> = {}) => <DataTable columns={COLUMNS} rows={ROWS} getRowId={(r) => r.id} caption="Invoices" {...props} />;
const dom = (node: ReactNode) =>
  new DOMParser().parseFromString(renderToStaticMarkup(<PercentProvider lang="en">{node}</PercentProvider>), "text/html");
const cells = (d: Document, row = "tbody tr") => [...d.querySelector(row)!.querySelectorAll("td")];

describe("DataTable on cards", () => {
  test("a long value wraps in its field and stays at the end", () => {
    const [, amount] = cells(dom(table({ cards: true })));
    expect(amount!.classList.contains("p-cards:flex-wrap")).toBe(true);
    const value = amount!.lastElementChild!;
    for (const c of ["p-cards:min-w-0", "p-cards:wrap-anywhere", "p-cards:ms-auto"]) expect(value.classList.contains(c)).toBe(true);
  });
});

describe("DataTable total rows on cards", () => {
  const columns: DataTableColumn<Row>[] = [...COLUMNS, { key: "extra", header: "Extra", hideOnCard: true }, { key: "none", header: "Empty" }];
  const props = { columns, cards: true, selectable: true, rowActions: () => [{ label: "Delete" }] } as const;
  const check = (row: Element) => {
    const [box, name, amount, note, extra, none, menu] = [...row.querySelectorAll("td")];
    expect(row.classList.contains("p-cards:flex")).toBe(true);
    expect(row.classList.contains("p-cards:bg-surface")).toBe(true);
    for (const c of [box, note, extra, none, menu]) expect(c!.classList.contains("p-cards:hidden")).toBe(true);
    expect(name!.classList.contains("p-cards:basis-full")).toBe(true);
    expect(amount!.classList.contains("p-cards:hidden")).toBe(false);
    const label = amount!.firstElementChild!;
    expect(label.textContent).toBe("Amount");
    expect(label.classList.contains("p-cards:inline")).toBe(true);
    expect(amount!.textContent).toBe("Amount47");
  };

  test("the total is a card: a name before each value, no line without a value or for a hidden column", () => {
    const d = dom(table({ ...props, totals: { amount: "47", extra: "9" } }));
    check(d.querySelector("tfoot tr")!);
    expect(d.querySelector("tfoot tr td:nth-child(2)")!.textContent).toBe("Total");
    const foot = d.querySelector("tfoot")!;
    expect(foot.classList.contains("p-cards:mt-3")).toBe(true);
    expect(foot.classList.contains("p-cards:[&_tr]:border")).toBe(true);
  });

  test("group totals are the same card, with space between the groups", () => {
    const d = dom(table({ ...props, groupBy: (r) => (r.id === "c" ? "B" : "A"), groupTotals: () => ({ amount: "47", extra: "9" }) }));
    check([...d.querySelector("tbody")!.querySelectorAll("tr")].at(-1)!);
    expect(d.querySelector('[role="region"]')!.classList.contains("p-cards:[&>table>tbody+tbody]:mt-3")).toBe(true);
  });

  test("a printed table has none of it", () => {
    const h = dom(table({ ...props, density: "print", totals: { amount: "47" } })).body.innerHTML;
    expect(h).not.toContain("p-cards:");
  });
});

describe("DataTable stickyFirstColumn", () => {
  const stuck = (el: Element, prefix = "") =>
    ["sticky", "start-0", "z-2", "transition-colors", "bg-(--p-held,var(--p-bg))", "in-data-[state=selected]:bg-surface-2"].every((c) => el.classList.contains(prefix + c)) &&
    el.classList.contains("in-[.bg-surface]:[--p-held:var(--p-surface)]");

  test("the first data column holds, in the head, the rows and the total; the box column scrolls", () => {
    const d = dom(table({ stickyFirstColumn: true, selectable: true, totals: { amount: "47" } }));
    for (const row of ["thead tr", "tbody tr", "tfoot tr"]) {
      const [box, first, second] = [...d.querySelector(row)!.children];
      expect(stuck(first!)).toBe(true);
      expect(box!.classList.contains("sticky")).toBe(false);
      expect(second!.classList.contains("sticky")).toBe(false);
    }
    // No fade over the column that holds.
    expect(d.querySelector('[role="region"]')!.classList.contains("[--p-edge-first:0px]")).toBe(true);
    expect(dom(table()).body.innerHTML).not.toContain("sticky");
  });

  test("on cards it holds only where the table shows, and never in print", () => {
    const [first] = cells(dom(table({ stickyFirstColumn: true, cards: true })));
    expect(stuck(first!, "md:")).toBe(true);
    expect(first!.classList.contains("sticky")).toBe(false);
    expect(dom(table({ stickyFirstColumn: true, density: "print" })).body.innerHTML).not.toContain("sticky");
  });

  test("a marked row keeps its bar on the column that holds", () => {
    const [first] = cells(dom(table({ stickyFirstColumn: true, rowTone: () => "marked" })));
    expect(first!.classList.contains("p-marked")).toBe(true);
  });

  test("a linked row still opens from its other cells: a second link that only a pointer finds", () => {
    const d = dom(table({ stickyFirstColumn: true, rowHref: (r) => `/i/${r.id}` }));
    const [first, amount, note] = cells(d);
    expect(first!.querySelectorAll("a")).toHaveLength(1);
    for (const cell of [amount!, note!]) {
      const a = cell.querySelector("a")!;
      expect(a.getAttribute("href")).toBe("/i/a");
      expect(a.getAttribute("aria-hidden")).toBe("true");
      expect(a.getAttribute("tabindex")).toBe("-1");
      expect(cell.classList.contains("relative")).toBe(true);
    }
    // A title column further on: its link covers the row, but not the cell that holds, which lies above it.
    const later = cells(dom(table({ stickyFirstColumn: true, titleColumn: "amount", rowHref: (r) => `/i/${r.id}` })));
    expect(later.map((c) => c.querySelectorAll("a").length)).toEqual([1, 1, 0]);
    expect(later[0]!.querySelector("a")!.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("DataTable caption on cards", () => {
  test("the caption takes the full width over the cards", () => {
    const region = dom(table({ cards: true })).querySelector('[role="region"]')!;
    expect(region.classList.contains("p-cards:[&>table>caption]:block")).toBe(true);
  });
});

describe("DataTable cardLabel", () => {
  const slot = (header: ReactNode) => {
    const columns: DataTableColumn<Row>[] = [COLUMNS[0]!, { key: "note", header, cardSlot: "meta", cardLabel: true }];
    return cells(dom(table({ columns, cards: true })))[1]!.textContent;
  };

  test("a colon stands between the header and the value, one time", () => {
    expect(slot("Cost known")).toBe("Cost known: First");
    expect(slot("Cost known:")).toBe("Cost known: First");
    expect(slot(<b>Note</b>)).toBe("Note: First");
  });
});

describe("DataTable selectBlocked and selectAll", () => {
  const selectBlocked = (r: Row) => (r.id === "b" ? "Already paid" : undefined);
  const boxes = (el: Element) => ({
    all: el.querySelector('thead [role="checkbox"]')!,
    rows: [...el.querySelectorAll('tbody [role="checkbox"]')],
  });
  const description = (el: Element) =>
    (el.getAttribute("aria-describedby") ?? "").split(" ").map((id) => document.getElementById(id)?.textContent).join("");

  test("a blocked row keeps a closed box that says why", async () => {
    const onSelectedChange = mock();
    const el = await mount(table({ selectable: true, selectBlocked, onSelectedChange }));
    const [a, b] = boxes(el).rows;
    expect(a!.hasAttribute("aria-disabled")).toBe(false);
    expect(b!.getAttribute("aria-disabled")).toBe("true");
    expect(description(b!)).toBe("Already paid");
    await click(b!);
    expect(b!.getAttribute("aria-checked")).toBe("false");
    expect(onSelectedChange).not.toHaveBeenCalled();
    // The reason is a tooltip too: on a tap, and on the focus of the box.
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("Already paid");
    await act(async () => (b as HTMLElement).blur());
    await act(async () => (a as HTMLElement).focus());
    await act(async () => (b as HTMLElement).focus());
    expect(document.querySelector('[role="tooltip"]')!.textContent).toBe("Already paid");
  });

  test("select all counts and takes the open rows only", async () => {
    const onSelectedChange = mock();
    const el = await mount(table({ selectable: true, selectBlocked, onSelectedChange }));
    await click(boxes(el).all);
    expect(onSelectedChange).toHaveBeenLastCalledWith(["a", "c"]);
    expect(boxes(el).all.getAttribute("data-state")).toBe("checked");
    await click(boxes(el).all);
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
  });

  test("a blocked row that is chosen stays chosen, and can be cleared", async () => {
    const onSelectedChange = mock();
    const el = await mount(table({ selectable: true, selectBlocked, defaultSelected: ["b"], onSelectedChange }));
    const b = () => boxes(el).rows[1]!;
    expect(b().hasAttribute("aria-disabled")).toBe(false);
    expect(boxes(el).all.getAttribute("data-state")).toBe("unchecked");
    await click(boxes(el).all);
    await click(boxes(el).all);
    expect(onSelectedChange).toHaveBeenLastCalledWith(["b"]);
    const before = b();
    await act(async () => (before as HTMLElement).focus());
    await click(before);
    expect(onSelectedChange).toHaveBeenLastCalledWith([]);
    // The same box, so it keeps the focus.
    expect(b()).toBe(before);
    expect(document.activeElement).toBe(before);
    expect(b().getAttribute("aria-disabled")).toBe("true");
  });

  test("with every row blocked there is nothing to select", async () => {
    const el = await mount(table({ selectable: true, selectBlocked: () => "Closed" }));
    expect((boxes(el).all as HTMLButtonElement).disabled).toBe(true);
  });

  test("selectAll false leaves an empty head cell", () => {
    const d = dom(table({ selectable: true, selectAll: false }));
    const head = d.querySelector("thead th")!;
    expect(head.innerHTML).toBe("");
    expect(d.querySelectorAll('tbody [role="checkbox"]')).toHaveLength(3);
  });
});
