import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, PercentProvider, StatusBadge } from "../src";

const doc = (node: React.ReactNode) => new DOMParser().parseFromString(renderToStaticMarkup(<PercentProvider lang="ar">{node}</PercentProvider>), "text/html").body.firstElementChild!;

describe("a badge of a number reads left to right", () => {
  test.each([["99+"], ["+5"], [1840], [-3], ["12"]])("%p", (value) => {
    const el = doc(<Badge className="absolute -end-1">{value}</Badge>);
    expect(el.querySelector("[dir]")!.getAttribute("dir")).toBe("ltr");
    expect(el.textContent).toBe(String(value));
    // Not on the badge itself: its logical classes (an end position) follow the page.
    expect(el.hasAttribute("dir")).toBe(false);
  });
  test("a number and a plus in two parts", () => {
    const n = 99;
    expect(doc(<Badge>{n}+</Badge>).querySelector("[dir]")!.textContent).toBe("99+");
  });
  test("a word, and a status, have no direction of their own", () => {
    for (const node of [<Badge>جديد</Badge>, <Badge>5 فواتير</Badge>, <StatusBadge>12</StatusBadge>]) expect(doc(node).querySelector("[dir]")).toBeNull();
  });
});

