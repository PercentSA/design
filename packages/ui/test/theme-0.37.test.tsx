import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider, ThemeSwitch } from "../src";

test("the modes go to a second row when one row is too narrow", () => {
  const h = renderToStaticMarkup(
    <PercentProvider lang="en">
      <ThemeSwitch />
    </PercentProvider>,
  );
  expect(h).toMatch(/role="radiogroup"[^>]*class="[^"]*\bflex-wrap\b|class="[^"]*\bflex-wrap\b[^"]*"[^>]*role="radiogroup"/);
});
