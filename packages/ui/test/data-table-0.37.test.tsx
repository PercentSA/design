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
