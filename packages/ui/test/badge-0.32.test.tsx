import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Badge, PercentProvider } from "../src";

test("a solid badge has the colours of the primary button", () => {
  const h = renderToStaticMarkup(
    <PercentProvider lang="en">
      <Badge variant="solid">3</Badge>
    </PercentProvider>,
  );
  expect(h).toContain("bg-primary text-primary-fg");
  expect(h).not.toContain("bg-fg");
});
