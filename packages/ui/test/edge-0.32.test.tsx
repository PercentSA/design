import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { AllocationTable, DataTable, LineItemsEditor, PercentProvider, Table, TableBody, TableCell, TableRow } from "../src";

const dom = (node: React.ReactNode) => {
  const el = document.createElement("div");
  el.innerHTML = renderToStaticMarkup(<PercentProvider lang="ar">{node}</PercentProvider>);
  return el;
};
const has = (el: Element, c: string) => el.className.split(" ").includes(c);

test("align edge is the end edge in both languages: no rtl:text-right, no tabular digits", () => {
  const td = dom(
    <Table>
      <TableBody>
        <TableRow>
          <TableCell align="edge">x</TableCell>
        </TableRow>
      </TableBody>
    </Table>,
  ).querySelector("td")!;
  expect([has(td, "text-end"), has(td, "rtl:text-right"), has(td, "tabular-nums")]).toEqual([true, false, false]);
  const line = dom(<LineItemsEditor lines={[{ id: "1" }]} getKey={(l) => l.id} caption="L" columns={[{ key: "a", header: "A", align: "edge", readOnly: true, cell: () => <button>b</button> }]} />);
  const div = line.querySelector("tbody td.text-end > div")!;
  expect([has(div, "justify-end"), has(div, "rtl:justify-start")]).toEqual([true, false]);
});

test("on the cards an end value stands at the end edge, with a description or without", () => {
  const el = dom(<DataTable caption="c" cards rows={[{ id: "1" }]} getRowId={(r) => r.id} columns={[{ key: "n", header: "N", cell: () => "n" }, { key: "t", header: "T", align: "end", cell: () => 5, description: () => "note" }]} />);
  expect(has(el.querySelectorAll("tbody td")[1]!, "p-cards:text-end")).toBe(true);
});

test("the amount fields of AllocationTable put their digits under the header in Arabic", () => {
  const el = dom(<AllocationTable caption="c" rows={[{ id: "1", open: "5.00" }]} columns={[]} value={{}} applied="0" rest="0" onValueChange={() => {}} />);
  // On the box, aimed at the input: an input does not inherit the text alignment.
  expect(el.querySelector("tbody input")!.parentElement!.className).toContain("rtl:[&_input]:text-right");
});
