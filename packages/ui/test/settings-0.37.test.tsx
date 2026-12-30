import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { PercentProvider, ValueRow } from "../src";

const value = (mono?: boolean) =>
  new DOMParser()
    .parseFromString(
      renderToStaticMarkup(
        <PercentProvider lang="en">
          <ValueRow label="Basis" value="from 1 January 2026 until 31 December 2026" mono={mono} />
        </PercentProvider>,
      ),
      "text/html",
    )
    .querySelector('[role="group"] span')!.classList;

test("words are not broken in the middle; a technical value is", () => {
  expect([value().contains("wrap-anywhere"), value().contains("break-all")]).toEqual([true, false]);
  expect([value(true).contains("break-all"), value(true).contains("wrap-anywhere")]).toEqual([true, false]);
});
