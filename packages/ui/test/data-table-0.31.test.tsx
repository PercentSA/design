import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { DataTable, PercentProvider, type DataTableColumn } from "../src";

import { useDom } from "./dom";

useDom();

type Row = { id: string; name: string; status: string; note: string; total: string };
const ROWS: Row[] = [
  { id: "a", name: "Order 1", status: "Late", note: "N1", total: "10" },
  { id: "b", name: "Order 2", status: "OK", note: "N2", total: "20" },
];
const COLUMNS: DataTableColumn<Row>[] = [
  { key: "name", header: "Order" },
  { key: "status", header: "State", cardSlot: "meta", cardLabel: true },
  { key: "note", header: "Note", cardSlot: "block" },
  { key: "total", header: "Total", cardSlot: "end" },
];
const html = (props: object = {}) =>
  renderToStaticMarkup(
    <PercentProvider lang="en">
      <DataTable columns={COLUMNS} rows={ROWS} getRowId={(r) => r.id} caption="Orders" {...props} />
    </PercentProvider>,
  );
const rows = (h: string) => [...new DOMParser().parseFromString(h, "text/html").querySelectorAll("tbody tr")];
const tone = (r: Row) => (r.id === "a" ? ("marked" as const) : undefined);

describe("DataTable 0.31", () => {
  test("rowTone marks that row only, in table and card mode", () => {
    for (const cards of [false, true]) {
      const [a, b] = rows(html({ rowTone: tone, cards }));
      expect(a!.getAttribute("data-tone")).toBe("marked");
      expect(a!.className).toContain("p-marked");
      expect(b!.hasAttribute("data-tone")).toBe(false);
      expect(b!.className).not.toContain("p-marked");
    }
  });
  test("a selected row keeps its background", () => {
    expect(html({ rowTone: tone })).toContain("data-[state=selected]:bg-surface-2");
  });
  test("a row that is selected and marked keeps both", () => {
    const [a] = rows(html({ rowTone: tone, selectable: true, selected: ["a"] }));
    expect(a!.getAttribute("data-state")).toBe("selected");
    expect(a!.getAttribute("data-tone")).toBe("marked");
    expect(a!.className).toContain("p-marked");
    expect(a!.className).toContain("data-[state=selected]:bg-surface-2");
  });
  test("cardLabel shows the header before the value in the card only", () => {
    const d = new DOMParser().parseFromString(html({ cards: true }), "text/html");
    const cell = d.querySelectorAll("tbody tr")[0]!.querySelectorAll("td")[1]!;
    const head = cell.querySelector("span.hidden")!;
    expect(head.textContent).toBe("State: ");
    expect(head.className).toContain("p-cards:inline");
    expect(head.className).toContain("text-fg-3");
    expect(cell.textContent).toBe("State: Late");
    // a slot column without cardLabel shows no header
    expect(d.querySelectorAll("tbody tr")[0]!.querySelectorAll("td")[2]!.textContent).toBe("N1");
  });
  test("card slots end, meta and block can shrink", () => {
    const cells = rows(html({ cards: true }))[0]!.querySelectorAll("td");
    for (const i of [1, 2, 3]) expect(cells[i]!.className).toContain("p-cards:min-w-0");
  });
});
