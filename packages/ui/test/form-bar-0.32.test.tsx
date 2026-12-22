import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { FormBar, PercentProvider } from "../src";

test("the sheet classes put the bar on the bottom edge of the sheet", () => {
  const h = renderToStaticMarkup(
    <PercentProvider lang="en">
      <FormBar className="-mx-6 -bottom-6 -mb-6 mt-auto px-6">x</FormBar>
    </PercentProvider>,
  );
  expect(h).toContain("-bottom-6");
  expect(h).not.toContain("bottom-0");
});
