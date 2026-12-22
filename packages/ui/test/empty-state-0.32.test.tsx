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
  expect(box({ mark })).toBe("mb-2");
  expect(box()).toContain("[&_svg]:size-6");
  expect(box({ mark }, { tone: "error" })).toContain("[&_svg]:size-6");
});
