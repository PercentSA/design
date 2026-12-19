import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Card, PercentProvider } from "../src";

import { useDom } from "./dom";

useDom();

const html = (tone?: "default" | "marked") =>
  renderToStaticMarkup(
    <PercentProvider lang="en">
      <Card title="Open" tone={tone}>Body</Card>
    </PercentProvider>,
  );
const root = (h: string) => new DOMParser().parseFromString(h, "text/html").body.firstElementChild!;

describe("Card tone", () => {
  test("marked adds the start bar and data-tone", () => {
    const el = root(html("marked"));
    expect(el.getAttribute("data-tone")).toBe("marked");
    expect(el.className).toContain("p-marked");
  });
  test("default and unset have neither", () => {
    for (const h of [html(), html("default")]) {
      const el = root(h);
      expect(el.hasAttribute("data-tone")).toBe(false);
      expect(el.className).not.toContain("p-marked");
    }
  });
});
