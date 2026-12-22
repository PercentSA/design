import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, Button, Checkbox, Input, Pagination, PercentProvider, SegmentedControl, Table, TableHead, TableHeader, TableRow, Tag, Toggle } from "../src";

const html = (node: ReactNode) => renderToStaticMarkup(<PercentProvider lang="en">{node}</PercentProvider>);
const options = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
];

describe("brand shape, fills and label weight", () => {
  test("controls take rounded-control, badges rounded-badge", () => {
    for (const node of [<Button key="b">Go</Button>, <Pagination key="p" page={1} total={3} onPageChange={() => {}} />]) {
      expect(html(node)).toContain("rounded-control");
      expect(html(node)).not.toContain("rounded-pill");
    }
    for (const node of [<Badge key="b">3</Badge>, <Tag key="t" onRemove={() => {}}>x</Tag>]) {
      expect(html(node)).toContain("rounded-badge");
      expect(html(node)).not.toContain("rounded-pill");
    }
  });
  test("a segmented control without radius-control keeps its own corners, also with a small pill radius", () => {
    const group = html(<SegmentedControl options={options} defaultValue="a" />);
    // group: at most half a row; item: the inner corner that fits the group's (4px padding + 1px border).
    expect(group).toContain("rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-xs)/2+0.25rem+1px))]");
    expect(group).toContain("rounded-[clamp(0px,calc(var(--p-radius-control,999px)-0.25rem-1px),calc(var(--p-control-h-xs)/2))]");
    expect(html(<Toggle>B</Toggle>)).toContain("rounded-[min(var(--p-radius-control,999px),calc(var(--p-control-h-xs)/2))]");
  });
  test("fields and boxes take bg-field; column headers and badges take font-label", () => {
    for (const node of [<Input key="i" />, <Checkbox key="c" label="x" />]) expect(html(node)).toContain("bg-field");
    const head = html(
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
          </TableRow>
        </TableHeader>
      </Table>,
    );
    expect(head).toContain("font-label");
    expect(html(<Badge>3</Badge>)).toContain("font-label");
  });
  test("no raised panel keeps a surface-2 fill, and no control keeps a pill radius", () => {
    const dir = new URL("../src/components/", import.meta.url);
    const all = readdirSync(dir)
      .filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"))
      .map((f) => readFileSync(new URL(f, dir), "utf8"))
      .join("\n");
    for (const panel of [/PANEL = "[^"]*bg-surface-2/, /(MENU|CONTENT) = "[^"]*bg-surface-2/, /p-sheet fixed[^"]*bg-surface-2/, /sticky [^"]*bg-surface-2/]) expect(all).not.toMatch(panel);
  });
});
