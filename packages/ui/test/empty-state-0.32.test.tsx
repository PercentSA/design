import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { EmptyState, PercentProvider, type BrandSlots } from "../src";

const box = (brand?: BrandSlots, props?: { tone: "error" }) => {
  const el = document.createElement("div");
  el.innerHTML = renderToStaticMarkup(
    <PercentProvider lang="en" brand={brand}>
      <EmptyState title="Nothing" {...props} />
    </PercentProvider>,
  );
  return el.firstElementChild!.firstElementChild!.className;
};

test("a brand's mark keeps its own size and colour; icons and Percent's mark keep the box's", () => {
  const mark = <svg className="size-10" />;
  // An svg with no size of its own still gets 24 px (without it, it has no width); a sized mark is not touched.
  expect(box({ mark })).toBe("mb-2 [&_svg:not([width],[height],[style],[class*='w-'],[class*='h-'],[class*='size-'])]:size-6");
  expect(box()).toContain("[&_:where(svg:not([data-riyal]))]:size-6");
  expect(box({ mark }, { tone: "error" })).toContain("[&_:where(svg:not([data-riyal]))]:size-6");
});
