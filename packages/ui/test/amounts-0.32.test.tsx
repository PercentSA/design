import { expect, test } from "bun:test";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AllocationTable, DataTable, Invoice, LineItemsEditor, PercentProvider, TotalsList } from "../src";

const html = (node: ReactNode) => renderToStaticMarkup(<PercentProvider lang="ar">{node}</PercentProvider>);
const dom = (node: ReactNode) => {
  const el = document.createElement("div");
  el.innerHTML = html(node);
  return el;
};
const right = (el: Element) => el.className.split(" ").includes("rtl:text-right");

test("in Arabic the header and the cells of a number column end on the right; the row menu cell does not", () => {
  const el = dom(
    <DataTable
      caption="Rows"
      rows={[{ id: "1", name: "A", total: 5 }]}
      getRowId={(r) => r.id}
      columns={[
        { key: "name", header: "Name", cell: (r) => r.name },
        { key: "total", header: "Total", align: "end", cell: (r) => r.total },
      ]}
      rowActions={() => [{ label: "Open", onSelect() {} }]}
    />,
  );
  const [head, cells] = [[...el.querySelectorAll("thead th")], [...el.querySelectorAll("tbody td")]];
  expect([right(head[1]!), right(cells[1]!)]).toEqual([true, true]);
  expect(right(cells.at(-1)!)).toBe(false);
});

test("totals, line items, allocation totals and invoice amounts too", () => {
  for (const dd of dom(<TotalsList items={[{ label: "Total", amount: 1 }]} />).querySelectorAll("dd")) expect(right(dd)).toBe(true);
  const lines = dom(
    <LineItemsEditor
      lines={[{ id: "1" }]}
      getKey={(l) => l.id}
      caption="Lines"
      columns={[{ key: "t", header: "Total", align: "end", readOnly: true, cell: () => <span>5</span> }]}
    />,
  );
  expect(lines.querySelector("tbody td.text-end > div")!.className).toContain("rtl:justify-start");
  const allocation = dom(<AllocationTable rows={[]} columns={[]} caption="Open" value={{}} applied="0" rest="0" onValueChange={() => {}} />);
  for (const dd of allocation.querySelectorAll("dl dd")) expect(right(dd)).toBe(true);
  const invoice = dom(
    <Invoice type="simplified" number="1" issueDate="2026-01-01" seller={{ name: "S" }} lines={[{ description: "x", quantity: 1, unitPrice: 2 }]} />,
  );
  const amounts = [...invoice.querySelectorAll("tbody td")].slice(1);
  expect(amounts.map(right)).toEqual([true, true, true, true, true]);
  for (const dd of invoice.querySelectorAll("dl.ms-auto dd")) expect(right(dd)).toBe(true);
});
