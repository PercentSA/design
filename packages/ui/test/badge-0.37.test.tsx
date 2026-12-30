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

describe("wrap", () => {
  const WRAP = ["h-auto", "min-h-6", "max-w-full", "whitespace-normal"];
  test("the badge grows with its text", () => {
    for (const node of [<Badge wrap>Waits for the finance manager</Badge>, <StatusBadge wrap>Waits for the finance manager</StatusBadge>]) {
      const el = doc(node);
      for (const c of WRAP) expect(el.classList.contains(c)).toBe(true);
      // The radius of a pill of one row, so more rows do not make an ellipse.
      expect([el.classList.contains("rounded-[min(var(--p-radius-badge,999px),0.75rem)]"), el.classList.contains("rounded-badge")]).toEqual([true, false]);
      expect([el.classList.contains("h-6"), el.classList.contains("whitespace-nowrap"), el.hasAttribute("wrap")]).toEqual([false, false, false]);
    }
  });
  test("without wrap one line of 24 px, as before", () => {
    const el = doc(<StatusBadge>Paid</StatusBadge>);
    expect([el.classList.contains("h-6"), el.classList.contains("whitespace-nowrap"), el.classList.contains("h-auto")]).toEqual([true, true, false]);
  });
});
