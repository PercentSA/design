import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { TreeTable } from "../src";
import { useDom } from "./dom";

useDom();

type Row = { id: string; parentId: string | null; name: string; no: string };
const ROWS: Row[] = [
  { id: "1", parentId: null, name: "Assets", no: "1000" },
  { id: "2", parentId: "1", name: "Cash", no: "1100" },
];
const dom = (props: object = {}) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(
      <TreeTable<Row>
        caption="Accounts"
        rows={ROWS}
        columns={[{ key: "name", header: "Account" }, { key: "no", header: "Number" }]}
        expanded={["1"]}
        onExpandedChange={() => {}}
        {...props}
      />,
    ),
    "text/html",
  );

describe("TreeTable 0.37", () => {
  test("the first cell is lower, so a row is as high as in a DataTable with a row menu", () => {
    const [first, second] = [...dom().querySelectorAll("tbody td")];
    expect(first!.classList.contains("py-1.5")).toBe(true);
    expect(second!.classList.contains("py-3")).toBe(true);
  });

  test("density compact: a lower head and cells, as in DataTable", () => {
    const d = dom({ density: "compact" });
    expect(d.querySelector("th")!.classList.contains("h-9")).toBe(true);
    const [first, second] = [...d.querySelectorAll("tbody td")];
    expect(first!.classList.contains("py-1.5")).toBe(true);
    expect(second!.classList.contains("py-2")).toBe(true);
  });

  test("hideCaption keeps the caption for a screen reader only", () => {
    expect(dom().querySelector("caption")!.classList.contains("sr-only")).toBe(false);
    expect(dom({ hideCaption: true }).querySelector("caption")!.classList.contains("sr-only")).toBe(true);
  });
});
