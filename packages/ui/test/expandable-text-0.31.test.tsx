import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { ExpandableText, PercentProvider } from "../src";

import { useDom } from "./dom";

useDom();

describe("ExpandableText 0.31", () => {
  test("a long unbroken text wraps anywhere", () => {
    const h = renderToStaticMarkup(
      <PercentProvider lang="en">
        <ExpandableText text={"A".repeat(120)} />
      </PercentProvider>,
    );
    expect(h).toContain("wrap-anywhere");
    expect(h).not.toContain("break-words");
  });
});
