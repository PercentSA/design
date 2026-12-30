import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Accordion, PercentProvider } from "../src";

const doc = (headingLevel?: 2 | 6) =>
  new DOMParser().parseFromString(
    renderToStaticMarkup(
      <PercentProvider lang="en">
        <Accordion headingLevel={headingLevel} items={[{ value: "a", title: "Open details", content: "x" }]} />
      </PercentProvider>,
    ),
    "text/html",
  );

describe("Accordion headingLevel", () => {
  test.each([[undefined, "H3"], [2, "H2"], [6, "H6"]] as const)("%p gives %s around the button", (level, tag) => {
    const button = doc(level).querySelector("button")!;
    expect(button.parentElement!.tagName).toBe(tag);
    expect(button.parentElement!.getAttribute("data-state")).toBe("closed");
    expect(button.parentElement!.parentElement!.querySelectorAll("h1,h2,h3,h4,h5,h6").length).toBe(1);
  });
});
