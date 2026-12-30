import { describe, expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DataTable, PercentProvider, type DataTableColumn, type DataTableProps } from "../src";
import { useDom } from "./dom";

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
