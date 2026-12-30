import { describe, expect, test } from "bun:test";
import { act } from "react";
import { DataTable, Table, TableBody, TableCell, TableRow } from "../src";
import { mount, useDom } from "./dom";

useDom();

const box = (el: HTMLElement) => el.querySelector("table")!.parentElement!;

describe("Table edges", () => {
  test("the box tells which side has more columns", async () => {
    const el = await mount(
      <Table caption="Wide">
        <TableBody>
          <TableRow>
            <TableCell>x</TableCell>
          </TableRow>
        </TableBody>
      </Table>,
    );
    const b = box(el);
    expect(b.classList.contains("p-edges")).toBe(true);
    expect(b.hasAttribute("data-more")).toBe(false);
    Object.defineProperty(b, "scrollWidth", { configurable: true, value: 500 });
    Object.defineProperty(b, "clientWidth", { configurable: true, value: 300 });
    await act(async () => void b.dispatchEvent(new Event("scroll")));
    expect(b.getAttribute("data-more")).toBe("end");
  });

  test("a printed table has no fade: its box does not cut what is outside", async () => {
    const el = await mount(<DataTable caption="c" rows={[{ id: "1" }]} getRowId={(r) => r.id} columns={[{ key: "id", header: "Id" }]} density="print" />);
    expect(box(el).classList.contains("mask-none")).toBe(true);
  });
});

describe("Table groups", () => {
  test("a line separates two groups of rows, not two groups of cards", async () => {
    const el = await mount(
      <DataTable caption="c" rows={[{ id: "1" }]} getRowId={(r) => r.id} columns={[{ key: "id", header: "Id" }]} cards groupBy={(r) => r.id} />,
    );
    const table = el.querySelector("table")!;
    expect(table.classList.contains("[&>tbody+tbody]:border-t")).toBe(true);
    expect(table.classList.contains("[&>tbody+tbody]:border-line")).toBe(true);
    expect(box(el).classList.contains("p-cards:[&>table>tbody+tbody]:border-t-0")).toBe(true);
  });
});
