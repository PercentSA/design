import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Pagination, PercentProvider, Steps } from "../src";

const doc = (node: React.ReactNode) => new DOMParser().parseFromString(renderToStaticMarkup(<PercentProvider lang="en">{node}</PercentProvider>), "text/html");

test("the page links wrap, at the end of the row", () => {
  const c = doc(<Pagination page={6} total={12} />).querySelector("ul")!.classList;
  expect([c.contains("flex-wrap"), c.contains("justify-end")]).toEqual([true, true]);
});

describe("Steps", () => {
  const d = () => doc(<Steps current={1} items={[{ label: "Details" }, { label: "Amounts", description: "With tax" }, { label: "Check" }]} />);
  test("a narrow container shows the words of the present step only; all words stay for a screen reader", () => {
    const list = d().querySelector("ol")!;
    expect(list.parentElement!.className).toContain("@container");
    // Its own width must not come from the content: in a flex row it would be 0.
    expect(list.parentElement!.classList.contains("w-full")).toBe(true);
    for (const word of ["Details", "Amounts", "With tax", "Check"]) expect(list.textContent).toContain(word);
    const texts = [...list.querySelectorAll("li:not([aria-hidden])")].map((li) => li.children[1]!.classList);
    expect(texts.map((c) => c.contains("sr-only"))).toEqual([true, false, true]);
    expect(texts.map((c) => c.contains("@xl:not-sr-only"))).toEqual([true, false, true]);
    expect([texts[1]!.contains("order-last"), texts[1]!.contains("basis-full"), texts[1]!.contains("@xl:order-none")]).toEqual([true, true, true]);
  });
  test("the present step keeps aria-current and its place", () => {
    const current = d().querySelectorAll('[aria-current="step"]');
    expect(current.length).toBe(1);
    expect(current[0]!.textContent).toBe("2AmountsWith taxStep 2 of 3");
  });
});
