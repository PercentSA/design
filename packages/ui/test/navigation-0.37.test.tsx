import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Pagination, PercentProvider } from "../src";

const doc = (node: React.ReactNode) => new DOMParser().parseFromString(renderToStaticMarkup(<PercentProvider lang="en">{node}</PercentProvider>), "text/html");

test("the page links wrap, at the end of the row", () => {
  const c = doc(<Pagination page={6} total={12} />).querySelector("ul")!.classList;
  expect([c.contains("flex-wrap"), c.contains("justify-end")]).toEqual([true, true]);
});

