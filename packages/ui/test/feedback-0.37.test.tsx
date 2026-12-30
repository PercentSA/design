import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Alert, PercentProvider, Tag } from "../src";

const doc = (node: React.ReactNode, lang: "en" | "ar" = "en") =>
  new DOMParser().parseFromString(renderToStaticMarkup(<PercentProvider lang={lang}>{node}</PercentProvider>), "text/html").body.firstElementChild!;

describe("Alert", () => {
  test("the action goes under the text when the text has less than 12rem", () => {
    const el = doc(<Alert title="Waits" action={<button>Send</button>}>Text</Alert>);
    expect(el.classList.contains("flex-wrap")).toBe(true);
    const text = el.querySelector("p")!.parentElement!;
    // 1.75rem: the icon and the gap after it.
    expect(text.className).toContain("min-w-[min(12rem,calc(100%-1.75rem))]");
    expect(el.lastElementChild!.classList.contains("max-w-full")).toBe(true);
  });
  test("a collapsible alert wraps from 768 px only; below it stays a grid", () => {
    const el = doc(<Alert title="Waits" collapsible action={<button>Send</button>}>Text</Alert>);
    expect(el.classList.contains("md:flex-wrap")).toBe(true);
    expect(el.classList.contains("flex-wrap")).toBe(false);
    expect(el.lastElementChild!.classList.contains("max-w-full")).toBe(true);
  });
});

describe("Tag", () => {
  test("a long label wraps in a box that grows; the remove button keeps its size", () => {
    const el = doc(<Tag onRemove={() => {}}>Customer: United Gulf General Contracting</Tag>);
    for (const c of ["min-h-8", "max-w-full", "py-0.5"]) expect(el.classList.contains(c)).toBe(true);
    expect(el.classList.contains("h-8")).toBe(false);
    // The radius of a pill of one row: a tag of more rows is a rounded box, so its text stays inside the border.
    expect(el.classList.contains("rounded-[min(var(--p-radius-badge,999px),1rem)]")).toBe(true);
    const [text, remove] = [...el.children];
    expect([text!.className, text!.textContent]).toEqual(["min-w-0 wrap-anywhere", "Customer: United Gulf General Contracting"]);
    expect(remove!.classList.contains("shrink-0")).toBe(true);
    expect(remove!.classList.contains("p-touch")).toBe(true);
  });
});
